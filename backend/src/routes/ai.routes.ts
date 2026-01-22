import express from 'express';
import { AIService } from '../services/ai.service.js';
import { SolveRequest, ChatRequest } from '../types/index.js';

const router = express.Router();

/**
 * POST /api/ai/solve
 * Generate AI solution for a problem
 */
router.post('/solve', async (req, res) => {
    try {
        const request: SolveRequest = req.body;

        // Validation
        if (!request.problemId || !request.language) {
            return res.status(400).json({
                success: false,
                error: 'problemId and language are required'
            });
        }

        console.log(`📝 Solving problem: ${request.problemId} in ${request.language}`);

        const solution = await AIService.solveProblem(request);

        res.json({
            success: true,
            data: solution
        });
    } catch (error: any) {
        console.error('Error solving problem:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/ai/chat
 * Chat with AI tutor
 */
router.post('/chat', async (req, res) => {
    try {
        const request: ChatRequest = req.body;

        if (!request.message) {
            return res.status(400).json({
                success: false,
                error: 'message is required'
            });
        }

        console.log(`💬 Chat message: ${request.message.substring(0, 50)}...`);

        const response = await AIService.chat(request);

        res.json({
            success: true,
            data: { response }
        });
    } catch (error: any) {
        console.error('Error in chat:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/ai/explain
 * Explain code snippet
 */
router.post('/explain', async (req, res) => {
    try {
        const { code, language, provider, apiKey } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                success: false,
                error: 'code and language are required'
            });
        }

        const explanation = await AIService.explainCode(code, language, provider, apiKey);

        res.json({
            success: true,
            data: { explanation }
        });
    } catch (error: any) {
        console.error('Error explaining code:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/ai/debug
 * Debug code
 */
router.post('/debug', async (req, res) => {
    try {
        const { code, language, error, expectedOutput, provider, apiKey } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                success: false,
                error: 'code and language are required'
            });
        }

        const debugInfo = await AIService.debugCode(
            code,
            language,
            error,
            expectedOutput,
            provider,
            apiKey
        );

        res.json({
            success: true,
            data: { debugInfo }
        });
    } catch (error: any) {
        console.error('Error debugging code:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;
