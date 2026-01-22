import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Brain, Search, Filter, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { problemsAPI, patternsAPI } from '../services/api';
import type { Problem } from '../services/api';

export default function Explorer() {
    const {
        problems,
        setProblems,
        patterns,
        setPatterns,
        selectedPattern,
        selectedDifficulty,
        setSelectedPattern,
        setSelectedDifficulty
    } = useStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [problemsData, patternsData] = await Promise.all([
                problemsAPI.getAll(),
                patternsAPI.getAll()
            ]);
            setProblems(problemsData);
            setPatterns(patternsData);
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredProblems = problems.filter(problem => {
        const matchesSearch = searchQuery === '' ||
            problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            problem.description.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesPattern = !selectedPattern || problem.pattern === selectedPattern;
        const matchesDifficulty = !selectedDifficulty || problem.difficulty === selectedDifficulty;

        return matchesSearch && matchesPattern && matchesDifficulty;
    });

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <header className="glass border-b border-white/10 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link to="/" className="flex items-center gap-3">
                            <Brain className="w-8 h-8 text-primary-400" />
                            <span className="text-2xl font-bold gradient-text">AlgoMentor AI</span>
                        </Link>
                        <div className="flex items-center gap-4">
                            <Link to="/" className="btn-ghost">Home</Link>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex gap-6">
                    {/* Sidebar - Filters */}
                    <aside className="w-64 flex-shrink-0">
                        <div className="glass-card sticky top-24">
                            <div className="flex items-center gap-2 mb-6">
                                <Filter className="w-5 h-5 text-primary-400" />
                                <h2 className="text-lg font-semibold">Filters</h2>
                            </div>

                            {/* Difficulty Filter */}
                            <div className="mb-6">
                                <h3 className="text-sm font-medium text-gray-400 mb-3">Difficulty</h3>
                                <div className="space-y-2">
                                    {['All', 'Easy', 'Medium', 'Hard'].map(diff => (
                                        <button
                                            key={diff}
                                            onClick={() => setSelectedDifficulty(diff === 'All' ? null : diff)}
                                            className={`w-full text-left px-3 py-2 rounded-lg transition-all ${(diff === 'All' && !selectedDifficulty) || selectedDifficulty === diff
                                                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                                                : 'hover:bg-white/5 text-gray-300'
                                                }`}
                                        >
                                            {diff}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Pattern Filter */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-400 mb-3">Patterns</h3>
                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                    <button
                                        onClick={() => setSelectedPattern(null)}
                                        className={`w-full text-left px-3 py-2 rounded-lg transition-all ${!selectedPattern
                                            ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                                            : 'hover:bg-white/5 text-gray-300'
                                            }`}
                                    >
                                        All Patterns
                                    </button>
                                    {patterns.map(pattern => (
                                        <button
                                            key={pattern.id}
                                            onClick={() => setSelectedPattern(pattern.name)}
                                            className={`w-full text-left px-3 py-2 rounded-lg transition-all text-sm ${selectedPattern === pattern.name
                                                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                                                : 'hover:bg-white/5 text-gray-300'
                                                }`}
                                        >
                                            <div className="flex justify-between items-center">
                                                <span>{pattern.name}</span>
                                                <span className="text-xs text-gray-500">{pattern.problemCount}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1">
                        {/* Search Bar */}
                        <div className="mb-6">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search problems..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 rounded-xl glass border border-white/10 bg-dark-surface text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        {/* Results Count */}
                        <div className="mb-4 text-gray-400">
                            Showing {filteredProblems.length} of {problems.length} problems
                        </div>

                        {/* Problem Grid */}
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="glass-card h-48 animate-pulse flex flex-col justify-between">
                                        <div className="space-y-3">
                                            <div className="h-6 bg-white/10 rounded w-3/4"></div>
                                            <div className="h-4 bg-white/5 rounded w-full"></div>
                                            <div className="h-4 bg-white/5 rounded w-2/3"></div>
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="h-6 w-16 bg-white/10 rounded-full"></div>
                                            <div className="h-6 w-16 bg-white/10 rounded-full"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredProblems.length === 0 ? (
                            <div className="glass-card text-center py-16 flex flex-col items-center">
                                <Search className="w-12 h-12 text-gray-600 mb-4" />
                                <h3 className="text-xl font-medium text-gray-300 mb-2">No problems found</h3>
                                <p className="text-gray-500">Try adjusting your search or filters</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredProblems.map((problem, idx) => (
                                    <ProblemCard key={problem.id} problem={problem} delay={idx * 0.05} />
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}

function ProblemCard({ problem, delay }: { problem: Problem; delay: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay }}
            className="h-full"
        >
            <Link to={`/problem/${problem.id}`} className="block h-full">
                <div className="glass-card hover:glow transition-all duration-300 group cursor-pointer h-full flex flex-col">
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold group-hover:text-primary-400 transition-colors line-clamp-1 mb-1">
                                {problem.title}
                            </h3>
                            <div className="flex items-center gap-2 mb-3">
                                <span className={`text-xs px-2 py-0.5 rounded-full border ${problem.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                    problem.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                        'bg-red-500/10 text-red-400 border-red-500/20'
                                    }`}>
                                    {problem.difficulty}
                                </span>
                            </div>
                        </div>
                    </div>

                    <p className="text-gray-400 text-sm line-clamp-3 mb-4 flex-1">
                        {problem.description}
                    </p>

                    <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
                        <span className="text-xs text-primary-300 bg-primary-500/10 px-2 py-1 rounded">
                            {problem.pattern}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-primary-400 transition-colors" />
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
