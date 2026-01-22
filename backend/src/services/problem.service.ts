import { getDatabase, prepare, saveDatabase } from '../config/db.config.js';
import { Problem, Pattern } from '../types/index.js';
import { randomUUID } from 'crypto';

export class ProblemService {
    /**
     * Get all problems with optional filters
     */
    static getAll(filters?: {
        pattern?: string;
        difficulty?: string;
        tags?: string[];
    }): Problem[] {
        let query = 'SELECT * FROM problems WHERE 1=1';
        const params: any[] = [];

        if (filters?.pattern) {
            query += ' AND pattern = ?';
            params.push(filters.pattern);
        }

        if (filters?.difficulty) {
            query += ' AND difficulty = ?';
            params.push(filters.difficulty);
        }

        query += ' ORDER BY difficulty, title';

        const rows = prepare(query).all(...params) as any[];
        return rows.map(this.mapRowToProblem);
    }

    /**
     * Get problem by ID or slug
     */
    static getById(idOrSlug: string): Problem | null {
        const row = prepare('SELECT * FROM problems WHERE id = ? OR slug = ?')
            .get(idOrSlug, idOrSlug) as any;

        return row ? this.mapRowToProblem(row) : null;
    }

    /**
     * Create new problem
     */
    static create(problem: Omit<Problem, 'id'>): Problem {
        const id = randomUUID();

        prepare(`
      INSERT INTO problems (
        id, title, slug, difficulty, pattern, description,
        constraints, examples, hints, tags, time_complexity, space_complexity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            id,
            problem.title,
            problem.slug,
            problem.difficulty,
            problem.pattern,
            problem.description,
            problem.constraints || null,
            JSON.stringify(problem.examples),
            JSON.stringify(problem.hints),
            JSON.stringify(problem.tags),
            problem.timeComplexity || null,
            problem.spaceComplexity || null
        );

        saveDatabase();
        return { id, ...problem };
    }

    /**
     * Get problems by pattern
     */
    static getByPattern(pattern: string): Problem[] {
        const rows = prepare('SELECT * FROM problems WHERE pattern = ? ORDER BY difficulty, title')
            .all(pattern) as any[];

        return rows.map(this.mapRowToProblem);
    }

    /**
     * Search problems
     */
    static search(query: string): Problem[] {
        const rows = prepare(`
      SELECT * FROM problems 
      WHERE title LIKE ? OR description LIKE ? OR tags LIKE ?
      ORDER BY difficulty, title
      LIMIT 20
    `).all(`%${query}%`, `%${query}%`, `%${query}%`) as any[];

        return rows.map(this.mapRowToProblem);
    }

    /**
     * Map database row to Problem object
     */
    private static mapRowToProblem(row: any): Problem {
        return {
            id: row.id,
            title: row.title,
            slug: row.slug,
            difficulty: row.difficulty,
            pattern: row.pattern,
            description: row.description,
            constraints: row.constraints,
            examples: JSON.parse(row.examples || '[]'),
            hints: JSON.parse(row.hints || '[]'),
            tags: JSON.parse(row.tags || '[]'),
            timeComplexity: row.time_complexity,
            spaceComplexity: row.space_complexity,
        };
    }
}

export class PatternService {
    /**
     * Get all patterns
     */
    static getAll(): Pattern[] {
        const rows = prepare('SELECT * FROM patterns ORDER BY name').all() as any[];
        return rows.map(this.mapRowToPattern);
    }

    /**
     * Get pattern by ID
     */
    static getById(id: string): Pattern | null {
        const row = prepare('SELECT * FROM patterns WHERE id = ?').get(id) as any;
        return row ? this.mapRowToPattern(row) : null;
    }

    /**
     * Create new pattern
     */
    static create(pattern: Omit<Pattern, 'id' | 'problemCount'>): Pattern {
        const id = randomUUID();

        prepare(`
      INSERT INTO patterns (id, name, description, key_concepts)
      VALUES (?, ?, ?, ?)
    `).run(
            id,
            pattern.name,
            pattern.description,
            JSON.stringify(pattern.keyConcepts)
        );

        saveDatabase();
        return { id, ...pattern, problemCount: 0 };
    }

    /**
     * Update problem count for pattern
     */
    static updateProblemCount(patternName: string) {
        const result = prepare('SELECT COUNT(*) as count FROM problems WHERE pattern = ?')
            .get(patternName) as any;

        prepare('UPDATE patterns SET problem_count = ? WHERE name = ?')
            .run(result.count, patternName);

        saveDatabase();
    }

    private static mapRowToPattern(row: any): Pattern {
        return {
            id: row.id,
            name: row.name,
            description: row.description,
            keyConcepts: JSON.parse(row.key_concepts || '[]'),
            problemCount: row.problem_count || 0,
        };
    }
}
