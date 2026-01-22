import express from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFile, unlink } from 'fs/promises';
import { randomUUID } from 'crypto';
import { join } from 'path';
import config from '../config/env.config.js';

const execAsync = promisify(exec);
const router = express.Router();

/**
 * POST /api/code/run
 * Execute code safely
 */
router.post('/run', async (req, res) => {
    try {
        const { language, code, input, testCases } = req.body;

        if (!language || !code) {
            return res.status(400).json({
                success: false,
                error: 'language and code are required'
            });
        }

        console.log(`🚀 Executing ${language} code...`);

        const result = await executeCode(language, code, input);

        // Run test cases if provided
        let testResults;
        if (testCases && testCases.length > 0) {
            testResults = await runTestCases(language, code, testCases);
        }

        res.json({
            success: result.success,
            data: {
                output: result.output,
                error: result.error,
                executionTime: result.executionTime,
                testResults
            }
        });
    } catch (error: any) {
        console.error('Error executing code:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Execute code based on language
 */
async function executeCode(
    language: string,
    code: string,
    input?: string
): Promise<{ success: boolean; output?: string; error?: string; executionTime?: number }> {
    const tempId = randomUUID();
    const startTime = Date.now();

    try {
        switch (language.toLowerCase()) {
            case 'python':
                return await executePython(code, input, tempId);
            case 'javascript':
            case 'js':
                return await executeJavaScript(code, input, tempId);
            case 'java':
                return await executeJava(code, tempId);
            case 'cpp':
            case 'c++':
                return await executeCpp(code, tempId);
            default:
                return {
                    success: false,
                    error: `Language ${language} is not supported yet`
                };
        }
    } catch (error: any) {
        return {
            success: false,
            error: error.message,
            executionTime: Date.now() - startTime
        };
    }
}

/**
 * Execute Python code
 */
async function executePython(code: string, input?: string, tempId?: string): Promise<any> {
    const filename = join('/tmp', `${tempId}.py`);

    try {
        await writeFile(filename, code);

        const command = input
            ? `echo "${input}" | python3 ${filename}`
            : `python3 ${filename}`;

        const { stdout, stderr } = await execAsync(command, { timeout: config.CODE_EXECUTION_TIMEOUT });

        await unlink(filename);

        return {
            success: !stderr,
            output: stdout || stderr,
            error: stderr || undefined
        };
    } catch (error: any) {
        await unlink(filename).catch(() => { });
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Execute JavaScript code
 */
async function executeJavaScript(code: string, input?: string, tempId?: string): Promise<any> {
    const filename = join('/tmp', `${tempId}.js`);

    try {
        await writeFile(filename, code);

        const command = input
            ? `echo "${input}" | node ${filename}`
            : `node ${filename}`;

        const { stdout, stderr } = await execAsync(command, { timeout: config.CODE_EXECUTION_TIMEOUT });

        await unlink(filename);

        return {
            success: !stderr,
            output: stdout || stderr,
            error: stderr || undefined
        };
    } catch (error: any) {
        await unlink(filename).catch(() => { });
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Execute Java code (simplified - requires Java installed)
 */
async function executeJava(code: string, tempId?: string): Promise<any> {
    return {
        success: false,
        error: 'Java execution requires Docker setup. Use Python or JavaScript for MVP.'
    };
}

/**
 * Execute C++ code (simplified - requires g++ installed)
 */
async function executeCpp(code: string, tempId?: string): Promise<any> {
    return {
        success: false,
        error: 'C++ execution requires Docker setup. Use Python or JavaScript for MVP.'
    };
}

/**
 * Run test cases
 */
async function runTestCases(language: string, code: string, testCases: any[]): Promise<any[]> {
    const results = [];

    for (const testCase of testCases) {
        const result = await executeCode(language, code, testCase.input);

        results.push({
            passed: result.output?.trim() === testCase.expectedOutput?.trim(),
            input: testCase.input,
            expected: testCase.expectedOutput,
            actual: result.output?.trim(),
            error: result.error
        });
    }

    return results;
}

export default router;
