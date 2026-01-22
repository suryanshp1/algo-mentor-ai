import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Type definitions
export interface Problem {
    id: string;
    title: string;
    slug: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    pattern: string;
    description: string;
    constraints?: string;
    examples: Array<{ input: string; output: string; explanation?: string }>;
    hints: string[];
    tags: string[];
}

export interface Pattern {
    id: string;
    name: string;
    description: string;
    keyConcepts: string[];
    problemCount: number;
}

export interface SolveRequest {
    problemId: string;
    language: string;
    mode: 'beginner' | 'interview' | 'optimization';
    provider?: 'ollama' | 'openai';
    apiKey?: string;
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
    visualization?: string;
}

export interface SolveResponse {
    pattern: string;
    approaches: Solution[];
    visualization: string;
    explanation: string;
    timeComplexity: string;
    spaceComplexity: string;
}

// API methods
export const problemsAPI = {
    getAll: async (filters?: { pattern?: string; difficulty?: string }) => {
        const response = await api.get<{ data: Problem[] }>('/problems', { params: filters });
        return response.data.data;
    },

    getById: async (id: string) => {
        const response = await api.get<{ data: Problem }>(`/problems/${id}`);
        return response.data.data;
    },

    search: async (query: string) => {
        const response = await api.get<{ data: Problem[] }>(`/problems/search/${query}`);
        return response.data.data;
    },
};

export const patternsAPI = {
    getAll: async () => {
        const response = await api.get<{ data: Pattern[] }>('/patterns');
        return response.data.data;
    },

    getById: async (id: string) => {
        const response = await api.get<{ data: Pattern }>(`/patterns/${id}`);
        return response.data.data;
    },
};

export const aiAPI = {
    solve: async (request: SolveRequest) => {
        const response = await api.post<{ data: SolveResponse }>('/ai/solve', request);
        return response.data.data;
    },

    chat: async (message: string, problemId?: string, history?: any[], provider?: string, apiKey?: string) => {
        const response = await api.post<{ data: { response: string } }>('/ai/chat', {
            message,
            problemId,
            conversationHistory: history,
            provider,
            apiKey,
        });
        return response.data.data.response;
    },

    explainCode: async (code: string, language: string, provider?: string, apiKey?: string) => {
        const response = await api.post<{ data: { explanation: string } }>('/ai/explain', {
            code,
            language,
            provider,
            apiKey,
        });
        return response.data.data.explanation;
    },
};

export const codeAPI = {
    run: async (language: string, code: string, input?: string, testCases?: any[]) => {
        const response = await api.post<{ data: any }>('/code/run', {
            language,
            code,
            input,
            testCases,
        });
        return response.data.data;
    },
};

export default api;
