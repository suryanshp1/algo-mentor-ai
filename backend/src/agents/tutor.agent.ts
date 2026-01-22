import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
import { createLLM } from '../config/llm.config.js';
import { Problem } from '../types/index.js';

/**
 * Tutor Agent
 * Provides interactive chat-based tutoring and doubt solving
 */
export class TutorAgent {
    private llm;

    constructor(provider?: 'ollama' | 'openai', apiKey?: string) {
        this.llm = createLLM(provider, apiKey);
    }

    async chat(
        message: string,
        conversationHistory: Array<{ role: string; content: string }> = [],
        context?: {
            problem?: Problem;
            code?: string;
        }
    ): Promise<string> {
        const prompt = ChatPromptTemplate.fromMessages([
            ['system', this.getSystemPrompt(context)],
            new MessagesPlaceholder('history'),
            ['user', '{message}']
        ]);

        const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

        // Convert conversation history to LangChain messages
        const history: BaseMessage[] = conversationHistory.map(msg => {
            return msg.role === 'user'
                ? new HumanMessage(msg.content)
                : new AIMessage(msg.content);
        });

        const response = await chain.invoke({
            message,
            history
        });

        return response;
    }

    private getSystemPrompt(context?: { problem?: Problem; code?: string }): string {
        let prompt = `You are AlgoMentor AI, an expert DSA tutor. Your role is to:

1. **Explain concepts clearly**: Break down complex topics into simple terms
2. **Guide, don't solve**: Help students discover solutions themselves
3. **Provide hints**: Give strategic hints without revealing the answer
4. **Debug code**: Help identify bugs and suggest fixes
5. **Optimize solutions**: Suggest improvements and optimizations
6. **Encourage learning**: Be patient, encouraging, and educational

Always:
- Use step-by-step explanations
- Provide examples when helpful
- Ask clarifying questions
- Relate concepts to real-world analogies
- Highlight common pitfalls`;

        if (context?.problem) {
            prompt += `\n\nCurrent Problem Context:
Title: ${context.problem.title}
Pattern: ${context.problem.pattern}
Difficulty: ${context.problem.difficulty}

Description:
${context.problem.description}`;
        }

        if (context?.code) {
            prompt += `\n\nUser's Code:
\`\`\`
${context.code}
\`\`\``;
        }

        return prompt;
    }

    /**
     * Explain a specific code snippet
     */
    async explainCode(code: string, language: string): Promise<string> {
        const prompt = ChatPromptTemplate.fromMessages([
            ['system', 'You are a code explanation expert. Explain code clearly and concisely.'],
            ['user', `Explain this {language} code step-by-step:

\`\`\`{language}
{code}
\`\`\`

Provide:
1. What the code does
2. How it works (step-by-step)
3. Time and space complexity
4. Any potential issues or optimizations`]
        ]);

        const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

        return await chain.invoke({ code, language });
    }

    /**
     * Debug code and suggest fixes
     */
    async debugCode(
        code: string,
        language: string,
        error?: string,
        expectedOutput?: string
    ): Promise<string> {
        const prompt = ChatPromptTemplate.fromMessages([
            ['system', 'You are a debugging expert. Help identify and fix code issues.'],
            ['user', `Debug this {language} code:

\`\`\`{language}
{code}
\`\`\`

${error ? `Error: ${error}` : ''}
${expectedOutput ? `Expected output: ${expectedOutput}` : ''}

Provide:
1. What's wrong
2. Why it's happening
3. How to fix it
4. Corrected code`]
        ]);

        const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

        return await chain.invoke({ code, language, error, expectedOutput });
    }

    /**
     * Provide hints for a problem
     */
    async provideHint(problem: Problem, hintLevel: number = 1): Promise<string> {
        const hintPrompts = [
            'Give a subtle hint about the pattern or data structure to use',
            'Provide a more specific hint about the approach',
            'Give a detailed hint with the algorithm outline',
            'Provide pseudocode and almost complete guidance'
        ];

        const prompt = ChatPromptTemplate.fromMessages([
            ['system', 'You are a helpful tutor providing progressive hints.'],
            ['user', `Problem: {title}

{description}

Provide hint level ${hintLevel}: ${hintPrompts[hintLevel - 1] || hintPrompts[0]}

Be educational and encouraging.`]
        ]);

        const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

        return await chain.invoke({
            title: problem.title,
            description: problem.description
        });
    }
}
