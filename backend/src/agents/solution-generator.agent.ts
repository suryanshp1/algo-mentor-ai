import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { createLLM } from '../config/llm.config.js';
import { Problem } from '../types/index.js';

/**
 * Solution Generator Agent
 * Generates code solutions in multiple languages with explanations
 */
export class SolutionGeneratorAgent {
    private llm;
    private chain;

    constructor(provider?: 'ollama' | 'openai', apiKey?: string) {
        this.llm = createLLM(provider, apiKey);
    }

    async generateSolution(
        problem: Problem,
        language: string,
        approach: 'brute_force' | 'optimized' | 'best',
        mode: 'beginner' | 'interview' | 'optimization'
    ): Promise<{
        code: string;
        explanation: string;
        timeComplexity: string;
        spaceComplexity: string;
    }> {
        const prompt = this.buildPrompt(approach, mode, language);
        const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

        const response = await chain.invoke({
            title: problem.title,
            description: problem.description,
            constraints: problem.constraints || 'Not specified',
            examples: JSON.stringify(problem.examples, null, 2),
            language,
            approach: this.getApproachDescription(approach)
        });

        return this.parseSolution(response);
    }

    private buildPrompt(approach: string, mode: string, language: string) {
        const systemPrompts = {
            beginner: `You are a patient DSA tutor explaining to a beginner. Provide:
- Clear, well-commented code
- Step-by-step explanation
- Why this approach works
- Common pitfalls to avoid`,

            interview: `You are an interview coach. Provide:
- Production-quality code
- Concise explanation focusing on key insights
- Time and space complexity analysis
- Follow-up optimization ideas`,

            optimization: `You are an optimization expert. Provide:
- Highly optimized code
- Detailed complexity analysis
- Trade-offs between different approaches
- Edge cases and optimizations`
        };

        return ChatPromptTemplate.fromMessages([
            ['system', systemPrompts[mode as keyof typeof systemPrompts]],
            ['user', `Problem: {title}

Description:
{description}

Constraints:
{constraints}

Examples:
{examples}

Generate a **{approach}** solution in **{language}**.

Format your response as:

## Code
\`\`\`{language}
// Your solution here
\`\`\`

## Explanation
[Step-by-step explanation]

## Complexity
- Time: O(?)
- Space: O(?)
`]
        ]);
    }

    private getApproachDescription(approach: string): string {
        const descriptions = {
            brute_force: 'brute force (naive, straightforward)',
            optimized: 'optimized (better than brute force)',
            best: 'optimal (best possible time/space complexity)'
        };
        return descriptions[approach as keyof typeof descriptions];
    }

    private parseSolution(response: string): {
        code: string;
        explanation: string;
        timeComplexity: string;
        spaceComplexity: string;
    } {
        // Extract code block
        const codeMatch = response.match(/```[\w]*\n([\s\S]*?)```/);
        const code = codeMatch ? codeMatch[1].trim() : '';

        // Extract explanation
        const explanationMatch = response.match(/## Explanation\n([\s\S]*?)(?=\n## |$)/);
        const explanation = explanationMatch ? explanationMatch[1].trim() : '';

        // Extract complexity
        const timeMatch = response.match(/Time:\s*O\(([^)]+)\)/i);
        const spaceMatch = response.match(/Space:\s*O\(([^)]+)\)/i);

        return {
            code,
            explanation,
            timeComplexity: timeMatch ? `O(${timeMatch[1]})` : 'O(n)',
            spaceComplexity: spaceMatch ? `O(${spaceMatch[1]})` : 'O(1)'
        };
    }
}
