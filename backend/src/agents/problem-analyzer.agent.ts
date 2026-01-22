import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { createLLM } from '../config/llm.config.js';
import { Problem } from '../types/index.js';

/**
 * Problem Analyzer Agent
 * Analyzes problem and identifies patterns, complexity, and approach hints
 */
export class ProblemAnalyzerAgent {
    private llm;
    private chain;

    constructor(provider?: 'ollama' | 'openai', apiKey?: string) {
        this.llm = createLLM(provider, apiKey);

        const prompt = ChatPromptTemplate.fromMessages([
            ['system', `You are an expert DSA problem analyzer. Analyze the given problem and provide:
1. **Pattern**: Identify the algorithmic pattern (e.g., Two Pointers, Sliding Window, Dynamic Programming)
2. **Key Insights**: What makes this problem solvable?
3. **Approach Hints**: High-level strategy without giving away the solution
4. **Time/Space Complexity**: Expected complexities for optimal solution

Be concise and educational.`],
            ['user', `Problem: {title}

Description:
{description}

Constraints:
{constraints}

Examples:
{examples}

Analyze this problem and provide your insights.`]
        ]);

        this.chain = prompt.pipe(this.llm).pipe(new StringOutputParser());
    }

    async analyze(problem: Problem): Promise<{
        pattern: string;
        insights: string;
        hints: string[];
        expectedComplexity: { time: string; space: string };
    }> {
        const response = await this.chain.invoke({
            title: problem.title,
            description: problem.description,
            constraints: problem.constraints || 'Not specified',
            examples: JSON.stringify(problem.examples, null, 2)
        });

        // Parse the response (in production, use structured output)
        return this.parseAnalysis(response);
    }

    private parseAnalysis(response: string): {
        pattern: string;
        insights: string;
        hints: string[];
        expectedComplexity: { time: string; space: string };
    } {
        // Simple parsing - in production, use JSON mode or structured output
        const lines = response.split('\n');

        return {
            pattern: this.extractSection(response, 'Pattern') || 'Unknown',
            insights: this.extractSection(response, 'Key Insights') || response,
            hints: [this.extractSection(response, 'Approach Hints') || 'Think about the optimal data structure'],
            expectedComplexity: {
                time: this.extractSection(response, 'Time') || 'O(n)',
                space: this.extractSection(response, 'Space') || 'O(1)'
            }
        };
    }

    private extractSection(text: string, section: string): string {
        const regex = new RegExp(`\\*\\*${section}\\*\\*:?\\s*(.+?)(?=\\n\\*\\*|$)`, 'i');
        const match = text.match(regex);
        return match ? match[1].trim() : '';
    }
}
