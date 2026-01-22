export interface Problem {
    id: string;
    title: string;
    slug: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    pattern: string;
    description: string;
    constraints?: string;
    examples: Example[];
    hints: string[];
    tags: string[];
    timeComplexity?: string;
    spaceComplexity?: string;
}

export interface Example {
    input: string;
    output: string;
    explanation?: string;
}

export interface Pattern {
    id: string;
    name: string;
    description: string;
    keyConcepts: string[];
    problemCount: number;
}

export interface Solution {
    id: string;
    problemId: string;
    language: string;
    approach: 'brute_force' | 'optimized' | 'best';
    code: string;
    explanation: string;
    timeComplexity: string;
    spaceComplexity: string;
    visualization?: string; // Mermaid diagram
}

export interface ChatMessage {
    id: string;
    problemId?: string;
    userMessage: string;
    aiResponse: string;
    timestamp: number;
}

export interface SolveRequest {
    problemId: string;
    language: string;
    mode: 'beginner' | 'interview' | 'optimization';
    provider?: 'ollama' | 'openai';
    apiKey?: string;
}

export interface SolveResponse {
    pattern: string;
    approaches: Solution[];
    visualization: string;
    explanation: string;
    timeComplexity: string;
    spaceComplexity: string;
}

export interface ChatRequest {
    problemId?: string;
    message: string;
    conversationHistory?: Array<{ role: string; content: string }>;
    provider?: 'ollama' | 'openai';
    apiKey?: string;
}

export interface CodeExecutionRequest {
    language: string;
    code: string;
    input?: string;
    testCases?: Array<{ input: string; expectedOutput: string }>;
}

export interface CodeExecutionResponse {
    success: boolean;
    output?: string;
    error?: string;
    executionTime?: number;
    testResults?: Array<{ passed: boolean; input: string; expected: string; actual: string }>;
}
