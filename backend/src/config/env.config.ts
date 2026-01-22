import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
    // AI Provider
    AI_PROVIDER: z.enum(['ollama', 'openai']).default('ollama'),

    // Ollama Config
    OLLAMA_BASE_URL: z.string().default('http://localhost:11434'),
    OLLAMA_MODEL: z.string().default('qwen2.5-coder:7b'),

    // OpenAI Config
    OPENAI_API_KEY: z.string().optional(),
    OPENAI_MODEL: z.string().default('gpt-4-turbo-preview'),

    // Server
    PORT: z.string().transform(Number).default('8000'),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    CORS_ORIGIN: z.string().default('http://localhost:3000'),

    // Database
    DATABASE_PATH: z.string().default('./data/algomentor.db'),

    // Code Execution
    CODE_EXECUTION_TIMEOUT: z.string().transform(Number).default('5000'),
    MAX_CODE_LENGTH: z.string().transform(Number).default('10000'),

    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('60000'),
    RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),

    // Cache
    CACHE_TTL: z.string().transform(Number).default('3600'),
    ENABLE_SOLUTION_CACHE: z.string().transform(val => val === 'true').default('true'),
});

export type EnvConfig = z.infer<typeof envSchema>;

let config: EnvConfig;

try {
    config = envSchema.parse(process.env);
} catch (error) {
    console.error('❌ Invalid environment configuration:', error);
    process.exit(1);
}

export default config;
