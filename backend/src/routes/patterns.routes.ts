import express from 'express';
import { PatternService } from '../services/problem.service.js';

const router = express.Router();

/**
 * GET /api/patterns
 * Get all patterns
 */
router.get('/', (req, res) => {
    try {
        const patterns = PatternService.getAll();

        res.json({
            success: true,
            data: patterns,
            count: patterns.length
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/patterns/:id
 * Get pattern by ID
 */
router.get('/:id', (req, res) => {
    try {
        const pattern = PatternService.getById(req.params.id);

        if (!pattern) {
            return res.status(404).json({
                success: false,
                error: 'Pattern not found'
            });
        }

        res.json({
            success: true,
            data: pattern
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;
