import express from 'express';
import { ProblemService, PatternService } from '../services/problem.service.js';

const router = express.Router();

/**
 * GET /api/problems
 * Get all problems with optional filters
 */
router.get('/', (req, res) => {
    try {
        const { pattern, difficulty, tags } = req.query;

        const filters: any = {};
        if (pattern) filters.pattern = pattern as string;
        if (difficulty) filters.difficulty = difficulty as string;
        if (tags) filters.tags = (tags as string).split(',');

        const problems = ProblemService.getAll(filters);

        res.json({
            success: true,
            data: problems,
            count: problems.length
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/problems/:id
 * Get problem by ID or slug
 */
router.get('/:id', (req, res) => {
    try {
        const problem = ProblemService.getById(req.params.id);

        if (!problem) {
            return res.status(404).json({
                success: false,
                error: 'Problem not found'
            });
        }

        res.json({
            success: true,
            data: problem
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/problems/pattern/:pattern
 * Get problems by pattern
 */
router.get('/pattern/:pattern', (req, res) => {
    try {
        const problems = ProblemService.getByPattern(req.params.pattern);

        res.json({
            success: true,
            data: problems,
            count: problems.length
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/problems/search
 * Search problems by query
 */
router.get('/search/:query', (req, res) => {
    try {
        const problems = ProblemService.search(req.params.query);

        res.json({
            success: true,
            data: problems,
            count: problems.length
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;
