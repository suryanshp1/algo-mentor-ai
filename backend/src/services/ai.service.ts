import { ProblemAnalyzerAgent } from '../agents/problem-analyzer.agent.js';
import { SolutionGeneratorAgent } from '../agents/solution-generator.agent.js';
import { VisualizationGeneratorAgent } from '../agents/visualization-generator.agent.js';
import { TutorAgent } from '../agents/tutor.agent.js';
import { ProblemService } from './problem.service.js';
import { SolveRequest, SolveResponse, ChatRequest } from '../types/index.js';
import { prepare, saveDatabase } from '../config/db.config.js';
import { randomUUID } from 'crypto';

/**
 * AI Service - Orchestrates LangGraph agents for solution generation
 */
export class AIService {
    /**
     * Generate complete solution with multiple approaches
     */
    static async solveProblem(request: SolveRequest): Promise<SolveResponse> {
        const problem = ProblemService.getById(request.problemId);

        if (!problem) {
            throw new Error(`Problem not found: ${request.problemId}`);
        }

        const { provider, apiKey, language, mode } = request;

        // Check cache first
        const cached = this.getCachedSolution(request.problemId, language);
        if (cached) {
            console.log('✅ Returning cached solution');
            return cached;
        }

        console.log(`🤖 Generating solution for: ${problem.title}`);

        // Step 1: Analyze problem
        const analyzer = new ProblemAnalyzerAgent(provider, apiKey);
        const analysis = await analyzer.analyze(problem);

        // Step 2: Generate solutions for different approaches
        const generator = new SolutionGeneratorAgent(provider, apiKey);

        const approaches = await Promise.all([
            generator.generateSolution(problem, language, 'brute_force', mode),
            generator.generateSolution(problem, language, 'optimized', mode),
            generator.generateSolution(problem, language, 'best', mode),
        ]);

        // Step 3: Generate visualization
        const visualizer = new VisualizationGeneratorAgent(provider, apiKey);
        let visualization: string;

        try {
            visualization = await visualizer.generateVisualization(
                problem,
                approaches[2].code, // Use best solution for visualization
                'best'
            );
        } catch (error) {
            console.warn('Visualization generation failed, using pattern template');
            visualization = await visualizer.generatePatternVisualization(
                problem.pattern,
                problem.examples[0]
            );
        }

        const response: SolveResponse = {
            pattern: analysis.pattern,
            approaches: approaches.map((sol, idx) => ({
                id: randomUUID(),
                problemId: problem.id,
                language,
                approach: ['brute_force', 'optimized', 'best'][idx] as any,
                code: sol.code,
                explanation: sol.explanation,
                timeComplexity: sol.timeComplexity,
                spaceComplexity: sol.spaceComplexity,
                visualization: idx === 2 ? visualization : undefined,
            })),
            visualization,
            explanation: approaches[2].explanation,
            timeComplexity: approaches[2].timeComplexity,
            spaceComplexity: approaches[2].spaceComplexity,
        };

        // Cache the solution
        this.cacheSolution(response);

        return response;
    }

    /**
     * Chat with AI tutor
     */
    static async chat(request: ChatRequest): Promise<string> {
        const { message, problemId, conversationHistory, provider, apiKey } = request;

        let context: any = {};

        if (problemId) {
            const problem = ProblemService.getById(problemId);
            if (problem) {
                context.problem = problem;
            }
        }

        const tutor = new TutorAgent(provider, apiKey);
        const response = await tutor.chat(message, conversationHistory || [], context);

        // Save to chat history
        if (problemId) {
            this.saveChatHistory(problemId, message, response);
        }

        return response;
    }

    /**
     * Explain code snippet
     */
    static async explainCode(code: string, language: string, provider?: string, apiKey?: string): Promise<string> {
        const tutor = new TutorAgent(provider as any, apiKey);
        return await tutor.explainCode(code, language);
    }

    /**
     * Debug code
     */
    static async debugCode(
        code: string,
        language: string,
        error?: string,
        expectedOutput?: string,
        provider?: string,
        apiKey?: string
    ): Promise<string> {
        const tutor = new TutorAgent(provider as any, apiKey);
        return await tutor.debugCode(code, language, error, expectedOutput);
    }

    // Cache helpers
    private static getCachedSolution(problemId: string, language: string): SolveResponse | null {
        const solutions = prepare('SELECT * FROM solutions WHERE problem_id = ? AND language = ?')
            .all(problemId, language) as any[];

        if (solutions.length === 0) return null;

        const approaches = solutions.map(sol => ({
            id: sol.id,
            problemId: sol.problem_id,
            language: sol.language,
            approach: sol.approach,
            code: sol.code,
            explanation: sol.explanation,
            timeComplexity: sol.time_complexity,
            spaceComplexity: sol.space_complexity,
            visualization: sol.visualization,
        }));

        const bestSolution = approaches.find(a => a.approach === 'best') || approaches[0];

        return {
            pattern: 'Cached',
            approaches,
            visualization: bestSolution.visualization || '',
            explanation: bestSolution.explanation,
            timeComplexity: bestSolution.timeComplexity,
            spaceComplexity: bestSolution.spaceComplexity,
        };
    }

    private static cacheSolution(response: SolveResponse) {
        for (const approach of response.approaches) {
            prepare(`
        INSERT OR REPLACE INTO solutions 
        (id, problem_id, language, approach, code, explanation, time_complexity, space_complexity, visualization)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
                approach.id,
                approach.problemId,
                approach.language,
                approach.approach,
                approach.code,
                approach.explanation,
                approach.timeComplexity,
                approach.spaceComplexity,
                approach.visualization || null
            );
        }
        saveDatabase();
    }

    private static saveChatHistory(problemId: string, userMessage: string, aiResponse: string) {
        prepare(`
      INSERT INTO chat_history (id, problem_id, user_message, ai_response)
      VALUES (?, ?, ?, ?)
    `).run(randomUUID(), problemId, userMessage, aiResponse);

        saveDatabase();
    }
}
