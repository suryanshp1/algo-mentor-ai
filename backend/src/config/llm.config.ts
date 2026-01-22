import { ChatOpenAI } from '@langchain/openai';
import { ChatOllama } from '@langchain/community/chat_models/ollama';
import config from './env.config.js';

export type LLMProvider = 'ollama' | 'openai';

export interface LLMConfig {
    provider: LLMProvider;
    model: string;
    temperature?: number;
    maxTokens?: number;
}

/**
 * Factory function to create LLM instance based on provider
 */
export function createLLM(providerOverride?: LLMProvider, apiKey?: string) {
    const provider = providerOverride || config.AI_PROVIDER;

    if (provider === 'openai') {
        const openaiKey = apiKey || config.OPENAI_API_KEY;

        if (!openaiKey) {
            throw new Error('OpenAI API key is required when using OpenAI provider');
        }

        return new ChatOpenAI({
            modelName: config.OPENAI_MODEL,
            temperature: 0.7,
            maxTokens: 2000,
            openAIApiKey: openaiKey,
        });
    }

    // Default to Ollama
    return new ChatOllama({
        baseUrl: config.OLLAMA_BASE_URL,
        model: config.OLLAMA_MODEL,
        temperature: 0.7,
        numCtx: 4096,
    });
}

/**
 * Get current LLM configuration
 */
export function getLLMConfig(): LLMConfig {
    return {
        provider: config.AI_PROVIDER,
        model: config.AI_PROVIDER === 'ollama' ? config.OLLAMA_MODEL : config.OPENAI_MODEL,
        temperature: 0.7,
        maxTokens: 2000,
    };
}

/**
 * Validate LLM connection
 */
export async function validateLLMConnection(provider?: LLMProvider): Promise<boolean> {
    try {
        const llm = createLLM(provider);
        await llm.invoke('test');
        return true;
    } catch (error) {
        console.error(`Failed to connect to ${provider || config.AI_PROVIDER}:`, error);
        return false;
    }
}
