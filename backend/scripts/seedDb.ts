import { initDatabase } from '../src/config/db.config.js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { prepare, saveDatabase } from '../src/config/db.config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function seedDatabase() {
    // Initialize database first
    await initDatabase();

    console.log('📚 Seeding database with problems and patterns...');

    // Load patterns
    const patternsData = JSON.parse(
        readFileSync(join(__dirname, '../../data/patterns.json'), 'utf-8')
    );

    for (const pattern of patternsData) {
        prepare(`
      INSERT OR REPLACE INTO patterns (id, name, description, key_concepts)
      VALUES (?, ?, ?, ?)
    `).run(
            pattern.id,
            pattern.name,
            pattern.description,
            JSON.stringify(pattern.keyConcepts)
        );
        console.log(`✅ Added pattern: ${pattern.name}`);
    }

    // Load problems
    const problemsData = JSON.parse(
        readFileSync(join(__dirname, '../../data/neetcode-problems.json'), 'utf-8')
    );

    for (const problem of problemsData) {
        prepare(`
      INSERT OR REPLACE INTO problems (
        id, title, slug, difficulty, pattern, description,
        constraints, examples, hints, tags
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
            problem.id,
            problem.title,
            problem.slug,
            problem.difficulty,
            problem.pattern,
            problem.description,
            problem.constraints || null,
            JSON.stringify(problem.examples),
            JSON.stringify(problem.hints),
            JSON.stringify(problem.tags)
        );
        console.log(`✅ Added problem: ${problem.title}`);
    }

    // Update problem counts for patterns
    for (const pattern of patternsData) {
        const result = prepare('SELECT COUNT(*) as count FROM problems WHERE pattern = ?')
            .get(pattern.name) as any;

        prepare('UPDATE patterns SET problem_count = ? WHERE name = ?')
            .run(result.count, pattern.name);
    }

    // Save database
    saveDatabase();

    console.log('');
    console.log('🎉 Database seeded successfully!');
    console.log(`   Patterns: ${patternsData.length}`);
    console.log(`   Problems: ${problemsData.length}`);
    console.log('');
}

seedDatabase().then(() => process.exit(0)).catch((err) => {
    console.error('Error seeding database:', err);
    process.exit(1);
});
