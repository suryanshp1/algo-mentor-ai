import { create } from 'zustand';
import type { Problem, Pattern } from '../services/api';

interface AppState {
    // AI Provider
    aiProvider: 'ollama' | 'openai';
    openaiApiKey: string;
    setAiProvider: (provider: 'ollama' | 'openai') => void;
    setOpenaiApiKey: (key: string) => void;

    // Current problem
    currentProblem: Problem | null;
    setCurrentProblem: (problem: Problem | null) => void;

    // Patterns
    patterns: Pattern[];
    setPatterns: (patterns: Pattern[]) => void;

    // Problems
    problems: Problem[];
    setProblems: (problems: Problem[]) => void;

    // Filters
    selectedPattern: string | null;
    selectedDifficulty: string | null;
    setSelectedPattern: (pattern: string | null) => void;
    setSelectedDifficulty: (difficulty: string | null) => void;

    // UI State
    sidebarOpen: boolean;
    chatOpen: boolean;
    toggleSidebar: () => void;
    toggleChat: () => void;

    // Theme
    theme: 'dark' | 'light';
    setTheme: (theme: 'dark' | 'light') => void;
}

export const useStore = create<AppState>((set) => ({
    // AI Provider
    aiProvider: 'ollama',
    openaiApiKey: '',
    setAiProvider: (provider) => set({ aiProvider: provider }),
    setOpenaiApiKey: (key) => set({ openaiApiKey: key }),

    // Current problem
    currentProblem: null,
    setCurrentProblem: (problem) => set({ currentProblem: problem }),

    // Patterns
    patterns: [],
    setPatterns: (patterns) => set({ patterns }),

    // Problems
    problems: [],
    setProblems: (problems) => set({ problems }),

    // Filters
    selectedPattern: null,
    selectedDifficulty: null,
    setSelectedPattern: (pattern) => set({ selectedPattern: pattern }),
    setSelectedDifficulty: (difficulty) => set({ selectedDifficulty: difficulty }),

    // UI State
    sidebarOpen: true,
    chatOpen: false,
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    toggleChat: () => set((state) => ({ chatOpen: !state.chatOpen })),

    // Theme
    theme: 'dark',
    setTheme: (theme) => set({ theme }),
}));
