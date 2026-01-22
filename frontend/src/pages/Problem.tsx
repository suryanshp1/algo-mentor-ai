import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Brain, ArrowLeft, Play, MessageSquare, Code, Eye, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import { problemsAPI, aiAPI, codeAPI } from '../services/api';
import type { Problem } from '../services/api';
import { useStore } from '../store/useStore';
import MermaidRenderer from '../components/MermaidRenderer';
import ChatInterface from '../components/ChatInterface';
import CodeEditor from '../components/CodeEditor';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ProblemPage() {
    const { id } = useParams<{ id: string }>();
    const { aiProvider, openaiApiKey } = useStore();
    const [problem, setProblem] = useState<Problem | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'description' | 'solutions' | 'playground'>('description');
    const [solution, setSolution] = useState<any>(null);
    const [solutionLoading, setSolutionLoading] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState('python');

    // Code Execution State
    const [code, setCode] = useState('# Write your solution here\n');
    const [output, setOutput] = useState<{ output?: string; error?: string }>({});
    const [runLoading, setRunLoading] = useState(false);

    useEffect(() => {
        loadProblem();
    }, [id]);

    const loadProblem = async () => {
        try {
            if (!id) return;
            const data = await problemsAPI.getById(id);
            setProblem(data);
        } catch (error) {
            console.error('Failed to load problem:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateSolution = async () => {
        if (!problem) return;

        setSolutionLoading(true);
        try {
            const result = await aiAPI.solve({
                problemId: problem.id,
                language: selectedLanguage,
                mode: 'beginner',
                provider: aiProvider,
                apiKey: aiProvider === 'openai' ? openaiApiKey : undefined,
            });
            setSolution(result);
            setActiveTab('solutions');
        } catch (error) {
            console.error('Failed to generate solution:', error);
            alert('Failed to generate solution. Make sure Ollama is running or provide OpenAI API key.');
        } finally {
            setSolutionLoading(false);
        }
    };

    const handleRunCode = async () => {
        setRunLoading(true);
        setOutput({});
        try {
            const result = await codeAPI.run(selectedLanguage, code);
            setOutput({
                output: result.output,
                error: result.error
            });
        } catch (error) {
            console.error('Failed to run code:', error);
            setOutput({ error: 'Failed to execute code' });
        } finally {
            setRunLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg">
                <header className="glass border-b border-white/10 h-[73px]"></header>
                <div className="max-w-7xl mx-auto px-6 py-8 animate-pulse">
                    <div className="h-8 bg-white/10 rounded w-1/3 mb-4"></div>
                    <div className="flex gap-2 mb-8">
                        <div className="h-6 w-16 bg-white/10 rounded-full"></div>
                        <div className="h-6 w-24 bg-white/10 rounded-full"></div>
                        <div className="h-6 w-12 bg-white/10 rounded-full"></div>
                    </div>
                    <div className="grid lg:grid-cols-[1fr_400px] gap-6">
                        <div className="space-y-4">
                            <div className="h-[400px] bg-white/5 rounded-2xl"></div>
                        </div>
                        <div className="h-[calc(100vh-8rem)] bg-white/5 rounded-2xl"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!problem) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl text-gray-400 mb-4">Problem not found</h2>
                    <Link to="/explore" className="btn-primary">
                        Back to Explorer
                    </Link>
                </div>
            </div>
        );
    }

    const difficultyColors = {
        Easy: 'difficulty-easy',
        Medium: 'difficulty-medium',
        Hard: 'difficulty-hard',
    };

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <header className="glass border-b border-white/10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link to="/explore" className="btn-ghost">
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            <div className="flex items-center gap-3">
                                <Brain className="w-8 h-8 text-primary-400" />
                                <span className="text-2xl font-bold gradient-text">AlgoMentor AI</span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Problem Title */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold mb-3">{problem.title}</h1>
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className={`tag ${difficultyColors[problem.difficulty]}`}>
                            {problem.difficulty}
                        </span>
                        <span className="tag">{problem.pattern}</span>
                        {problem.tags.map(tag => (
                            <span key={tag} className="tag text-xs">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6 flex gap-2 border-b border-white/10">
                    <TabButton
                        active={activeTab === 'description'}
                        onClick={() => setActiveTab('description')}
                        icon={<Eye className="w-4 h-4" />}
                    >
                        Description
                    </TabButton>
                    <TabButton
                        active={activeTab === 'solutions'}
                        onClick={() => setActiveTab('solutions')}
                        icon={<Brain className="w-4 h-4" />}
                    >
                        AI Solutions
                    </TabButton>
                    <TabButton
                        active={activeTab === 'playground'}
                        onClick={() => setActiveTab('playground')}
                        icon={<Code className="w-4 h-4" />}
                    >
                        Playground
                    </TabButton>
                </div>

                {/* Tab Content */}
                <div className="grid lg:grid-cols-[1fr_400px] gap-6">
                    {/* Main Content */}
                    <div>
                        {activeTab === 'description' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card"
                            >
                                <h2 className="text-xl font-semibold mb-4">Problem Description</h2>
                                <div className="prose prose-invert max-w-none text-gray-300">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{problem.description}</ReactMarkdown>
                                </div>

                                {problem.constraints && (
                                    <div className="mt-6">
                                        <h3 className="text-lg font-semibold mb-2">Constraints</h3>
                                        <div className="text-gray-300">
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{problem.constraints}</ReactMarkdown>
                                        </div>
                                    </div>
                                )}

                                <div className="mt-6">
                                    <h3 className="text-lg font-semibold mb-3">Examples</h3>
                                    {problem.examples.map((example, idx) => (
                                        <div key={idx} className="mb-4 p-4 bg-dark-elevated rounded-lg">
                                            <div className="text-sm text-gray-400 mb-1">Example {idx + 1}:</div>
                                            <div className="font-mono text-sm">
                                                <div className="text-accent-400">Input: {example.input}</div>
                                                <div className="text-primary-400">Output: {example.output}</div>
                                                {example.explanation && (
                                                    <div className="text-gray-400 mt-2">
                                                        <strong>Explanation:</strong> {example.explanation}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {problem.hints.length > 0 && (
                                    <div className="mt-6">
                                        <h3 className="text-lg font-semibold mb-2">Hints</h3>
                                        <ul className="space-y-2">
                                            {problem.hints.map((hint, idx) => (
                                                <li key={idx} className="text-gray-300 flex gap-2">
                                                    <span className="text-primary-400">•</span>
                                                    <span>{hint}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'solutions' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card"
                            >
                                <h2 className="text-xl font-semibold mb-4">AI-Generated Solutions</h2>

                                {!solution ? (
                                    <div className="text-center py-12">
                                        <p className="text-gray-400 mb-6">
                                            Generate AI-powered solutions in multiple programming languages
                                        </p>
                                        <div className="flex items-center justify-center gap-4 mb-6">
                                            <select
                                                value={selectedLanguage}
                                                onChange={(e) => setSelectedLanguage(e.target.value)}
                                                className="input"
                                            >
                                                <option value="python">Python</option>
                                                <option value="javascript">JavaScript</option>
                                                <option value="java">Java</option>
                                                <option value="cpp">C++</option>
                                            </select>
                                        </div>
                                        <button
                                            onClick={handleGenerateSolution}
                                            disabled={solutionLoading}
                                            className="btn-primary"
                                        >
                                            {solutionLoading ? (
                                                'Generating...'
                                            ) : (
                                                <>
                                                    <Play className="w-4 h-4" />
                                                    Generate Solution
                                                </>
                                            )}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {solution.visualization && (
                                            <div className="mb-6">
                                                <h3 className="text-lg font-semibold mb-2">Visualization</h3>
                                                <MermaidRenderer chart={solution.visualization} />
                                            </div>
                                        )}

                                        {solution.approaches.map((approach: any, idx: number) => (
                                            <div key={idx} className="bg-dark-elevated rounded-lg p-4">
                                                <h3 className="text-lg font-semibold mb-2 capitalize">
                                                    {approach.approach.replace('_', ' ')} Approach
                                                </h3>
                                                <div className="mb-3">
                                                    <div className="text-sm text-gray-400">
                                                        Time: <span className="text-primary-400">{approach.timeComplexity}</span>
                                                        {' | '}
                                                        Space: <span className="text-accent-400">{approach.spaceComplexity}</span>
                                                    </div>
                                                </div>
                                                <pre className="code-block overflow-x-auto">
                                                    <code>{approach.code}</code>
                                                </pre>
                                                <div className="mt-3 text-gray-300 text-sm">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{approach.explanation}</ReactMarkdown>
                                                </div>
                                                {approach.visualization && (
                                                    <div className="mt-4">
                                                        <MermaidRenderer chart={approach.visualization} />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'playground' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card h-[600px] flex flex-col"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-semibold">Code Playground</h2>
                                    <div className="flex items-center gap-4">
                                        <select
                                            value={selectedLanguage}
                                            onChange={(e) => setSelectedLanguage(e.target.value)}
                                            className="input py-1 px-3 text-sm"
                                        >
                                            <option value="python">Python</option>
                                            <option value="javascript">JavaScript</option>
                                        </select>
                                        <button
                                            onClick={handleRunCode}
                                            disabled={runLoading}
                                            className="btn-primary py-1 px-4 text-sm"
                                        >
                                            {runLoading ? (
                                                <Loader className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <Play className="w-4 h-4" />
                                                    Run Code
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex-1 grid grid-rows-2 gap-4 min-h-0">
                                    <CodeEditor
                                        language={selectedLanguage}
                                        value={code}
                                        onChange={(val) => setCode(val || '')}
                                    />

                                    <div className="bg-[#1e1e1e] rounded-lg p-4 font-mono text-sm overflow-auto border border-white/10">
                                        <div className="text-gray-400 mb-2 border-b border-white/10 pb-1">Output:</div>
                                        {output.error ? (
                                            <div className="text-red-400 whitespace-pre-wrap">{output.error}</div>
                                        ) : output.output ? (
                                            <div className="text-gray-300 whitespace-pre-wrap">{output.output}</div>
                                        ) : (
                                            <div className="text-gray-600 italic">Run code to see output...</div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* Sidebar - Chat */}
                    <div>
                        <div className="glass-card sticky top-24 h-[calc(100vh-8rem)] flex flex-col">
                            <div className="flex items-center gap-2 mb-4 flex-shrink-0">
                                <MessageSquare className="w-5 h-5 text-primary-400" />
                                <h2 className="text-lg font-semibold">AI Tutor Chat</h2>
                            </div>
                            <div className="flex-1 min-h-0">
                                <ChatInterface problemId={problem.id} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TabButton({
    active,
    onClick,
    icon,
    children,
}: {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-all ${active
                ? 'border-primary-500 text-primary-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
                }`}
        >
            {icon}
            <span>{children}</span>
        </button>
    );
}
