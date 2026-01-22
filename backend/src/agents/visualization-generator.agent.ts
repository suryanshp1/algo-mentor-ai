import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { createLLM } from '../config/llm.config.js';
import { Problem } from '../types/index.js';

/**
 * Visualization Generator Agent
 * Creates Mermaid diagrams to visualize algorithm execution
 */
export class VisualizationGeneratorAgent {
    private llm;

    constructor(provider?: 'ollama' | 'openai', apiKey?: string) {
        this.llm = createLLM(provider, apiKey);
    }

    async generateVisualization(
        problem: Problem,
        code: string,
        approach: string
    ): Promise<string> {
        const prompt = ChatPromptTemplate.fromMessages([
            ['system', `You are an expert at creating algorithm visualizations using Mermaid.js.

Create a clear, educational Mermaid diagram that shows:
- Algorithm flow
- Key data structure states
- Decision points
- Step-by-step execution for a sample input

Use appropriate diagram types:
- flowchart: for algorithm flow
- graph: for tree/graph traversals
- sequenceDiagram: for recursive calls
- classDiagram: for data structures

Keep it simple and educational. Focus on the KEY steps.`],
            ['user', `Problem: {title}

Code:
\`\`\`
{code}
\`\`\`

Example Input: {exampleInput}

Create a Mermaid diagram showing how this algorithm works step-by-step.
Return ONLY the Mermaid code, no explanation.`]
        ]);

        const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

        const exampleInput = problem.examples[0]?.input || 'sample input';

        const mermaidCode = await chain.invoke({
            title: problem.title,
            code,
            exampleInput
        });

        return this.cleanMermaidCode(mermaidCode);
    }

    private cleanMermaidCode(code: string): string {
        // Remove markdown code blocks if present
        let cleaned = code.replace(/```mermaid\n?/g, '').replace(/```\n?/g, '');

        // Ensure it starts with a valid Mermaid diagram type
        if (!cleaned.match(/^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram)/)) {
            cleaned = 'graph TD\n' + cleaned;
        }

        return cleaned.trim();
    }

    /**
     * Generate pattern-specific visualization template
     */
    async generatePatternVisualization(pattern: string, example: any): Promise<string> {
        const templates: Record<string, string> = {
            'Two Pointers': `graph LR
    A[Start: left=0, right=n-1] --> B{Compare elements}
    B -->|Match| C[Process pair]
    B -->|No match| D[Move pointers]
    D --> E[left++, right--]
    E --> F{Pointers crossed?}
    F -->|No| B
    F -->|Yes| G[End]`,

            'Sliding Window': `graph TD
    A[Window: start=0, end=0] --> B[Expand window: end++]
    B --> C{Valid window?}
    C -->|Yes| D[Update result]
    C -->|No| E[Shrink: start++]
    D --> F{End < n?}
    E --> F
    F -->|Yes| B
    F -->|No| G[Return result]`,

            'Binary Search': `graph TD
    A[left=0, right=n-1] --> B[mid = left + right / 2]
    B --> C{arr[mid] == target?}
    C -->|Yes| D[Found! Return mid]
    C -->|No| E{arr[mid] < target?}
    E -->|Yes| F[left = mid + 1]
    E -->|No| G[right = mid - 1]
    F --> H{left <= right?}
    G --> H
    H -->|Yes| B
    H -->|No| I[Not found]`
        };

        return templates[pattern] || this.getGenericTemplate();
    }

    private getGenericTemplate(): string {
        return `graph TD
    A[Start] --> B[Process Input]
    B --> C[Apply Algorithm]
    C --> D[Return Result]`;
    }
}
