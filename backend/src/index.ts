import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import config from './config/env.config.js';
import { initDatabase, closeDatabase } from './config/db.config.js';

// Import routes
import problemsRoutes from './routes/problems.routes.js';
import patternsRoutes from './routes/patterns.routes.js';
import aiRoutes from './routes/ai.routes.js';
import codeRoutes from './routes/code.routes.js';

const app = express();

// Initialize database
console.log('Initializing database...');
await initDatabase();

// Middleware
app.use(helmet());
app.use(cors({
    origin: config.CORS_ORIGIN,
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MS,
    max: config.RATE_LIMIT_MAX_REQUESTS,
    message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: config.NODE_ENV,
        aiProvider: config.AI_PROVIDER
    });
});

// API Routes
app.use('/api/problems', problemsRoutes);
app.use('/api/patterns', patternsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/code', codeRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Error:', err);

    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal server error'
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...');
    closeDatabase();
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, closing server...');
    closeDatabase();
    process.exit(0);
});

// Start server
const PORT = config.PORT;
app.listen(PORT, () => {
    console.log('');
    console.log('🧠 ====================================');
    console.log('   AlgoMentor AI Backend Server');
    console.log('   ====================================');
    console.log('');
    console.log(`   🚀 Server running on port ${PORT}`);
    console.log(`   🌍 Environment: ${config.NODE_ENV}`);
    console.log(`   🤖 AI Provider: ${config.AI_PROVIDER}`);
    console.log(`   📊 Database: ${config.DATABASE_PATH}`);
    console.log('');
    console.log('   API Endpoints:');
    console.log(`   - GET  /health`);
    console.log(`   - GET  /api/problems`);
    console.log(`   - GET  /api/patterns`);
    console.log(`   - POST /api/ai/solve`);
    console.log(`   - POST /api/ai/chat`);
    console.log(`   - POST /api/code/run`);
    console.log('');
    console.log('🧠 ====================================');
    console.log('');
});

export default app;
