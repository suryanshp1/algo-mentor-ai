import { Link } from 'react-router-dom';
import { Brain, Code, MessageSquare, Zap, ChevronRight, Github, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
    return (
        <div className="min-h-screen bg-gradient-dark">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Animated background elements */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/20 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute top-60 -left-40 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl animate-pulse animation-delay-1000" />
                </div>

                {/* Navigation */}
                <nav className="relative z-10 px-6 py-6">
                    <div className="max-w-7xl mx-auto flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <Brain className="w-8 h-8 text-primary-400" />
                            <span className="text-2xl font-bold gradient-text">AlgoMentor AI</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <a href="https://github.com/suryanshp1/algo-mentor-ai" target="_blank" rel="noopener noreferrer" className="btn-ghost">
                                <Github className="w-5 h-5" />
                            </a>
                            <Link to="/explore" className="btn-primary">
                                Get Started <ChevronRight className="w-4 h-4 ml-1" />
                            </Link>
                        </div>
                    </div>
                </nav>

                {/* Hero Content */}
                <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-6xl font-bold mb-6"
                    >
                        Master DSA Through
                        <br />
                        <span className="gradient-text">AI-Guided Learning</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto"
                    >
                        Interactive DSA tutor powered by AI. Learn through visualization, not memorization. Built for FAANG interviews.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="flex gap-4 justify-center"
                    >
                        <Link to="/explore" className="btn-primary px-8 py-4 text-lg">
                            Start Learning Free
                        </Link>
                        <a href="#features" className="btn-secondary px-8 py-4 text-lg">
                            Learn More
                        </a>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="mt-16 flex gap-12 justify-center"
                    >
                        <div>
                            <div className="text-4xl font-bold gradient-text">60+</div>
                            <div className="text-gray-400 mt-1">Curated Problems</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold gradient-text">18</div>
                            <div className="text-gray-400 mt-1">Patterns</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold gradient-text">∞</div>
                            <div className="text-gray-400 mt-1">AI Solutions</div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Features Section */}
            <div id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-24">
                <h2 className="text-4xl font-bold text-center mb-16">
                    <span className="gradient-text">Why AlgoMentor AI?</span>
                </h2>

                <div className="grid md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<Brain className="w-8 h-8" />}
                        title="AI Tutor"
                        description="Local LLM (Ollama) or OpenAI. Get personalized explanations, hints, and step-by-step solutions."
                        delay={0}
                    />
                    <FeatureCard
                        icon={<Zap className="w-8 h-8" />}
                        title="Visual Learning"
                        description="Algorithm visualizations with Mermaid diagrams. See exactly how algorithms work."
                        delay={0.1}
                    />
                    <FeatureCard
                        icon={<Code className="w-8 h-8" />}
                        title="Code Playground"
                        description="Write, run, and test code in Python, JavaScript, Java, and C++. Instant feedback."
                        delay={0.2}
                    />
                    <FeatureCard
                        icon={<MessageSquare className="w-8 h-8" />}
                        title="Chat Tutor"
                        description="Ask questions, get hints, debug code. Context-aware AI assistant for every problem."
                        delay={0.3}
                    />
                    <FeatureCard
                        icon={<Layers className="w-8 h-8" />}
                        title="Pattern-Based"
                        description="Learn by patterns like Two Pointers, DP, Sliding Window. Master concepts, not problems."
                        delay={0.4}
                    />
                    <FeatureCard
                        icon={<Github className="w-8 h-8" />}
                        title="Open Source"
                        description="Completely free and open source. Contribute to the community and learn together."
                        delay={0.5}
                    />
                </div>
            </div>

            {/* CTA Section */}
            <div className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center">
                <div className="glass-card">
                    <h2 className="text-3xl font-bold mb-4">Ready to Master DSA?</h2>
                    <p className="text-gray-300 mb-8">
                        Join thousands learning data structures and algorithms the smart way.
                        <br />
                        100% Free. 100% Open Source.
                    </p>
                    <Link to="/explore" className="btn-primary px-8 py-4 text-lg">
                        Start Learning Now
                    </Link>
                </div>
            </div>
        </div>
    );
}

function FeatureCard({
    icon,
    title,
    description,
    delay,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
    delay: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            viewport={{ once: true }}
            className="glass-card hover:glow transition-all duration-300 group cursor-pointer flex flex-col items-center text-center h-full p-8"
        >
            <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center text-primary-400 mb-6 group-hover:scale-110 group-hover:bg-primary-500/20 transition-all duration-300">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
            <p className="text-gray-400 leading-relaxed min-h-[50px]">{description}</p>
        </motion.div>
    );
}
