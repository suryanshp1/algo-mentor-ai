import { useState } from 'react';
import { Send, Loader } from 'lucide-react';
import { aiAPI } from '../services/api';
import { useStore } from '../store/useStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatInterfaceProps {
    problemId?: string;
}

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export default function ChatInterface({ problemId }: ChatInterfaceProps) {
    const { aiProvider, openaiApiKey } = useStore();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await aiAPI.chat(
                input,
                problemId,
                messages,
                aiProvider,
                aiProvider === 'openai' ? openaiApiKey : undefined
            );

            const assistantMessage: Message = { role: 'assistant', content: response };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage: Message = {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please make sure Ollama is running or provide an OpenAI API key.',
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto mb-4 space-y-4 min-h-0">
                {messages.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                        <p className="mb-2">👋 Hi! I'm your AI tutor.</p>
                        <p className="text-sm">Ask me anything about this problem!</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => (
                        <div
                            key={idx}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] px-4 py-2 rounded-lg ${msg.role === 'user'
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-dark-elevated text-gray-200'
                                    }`}
                            >
                                <div className="text-sm prose prose-invert max-w-none break-words">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    ))
                )}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-dark-elevated px-4 py-2 rounded-lg flex items-center gap-2">
                            <Loader className="w-4 h-4 animate-spin text-primary-400" />
                            <span className="text-sm text-gray-400">Thinking...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="flex gap-2">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask a question..."
                    className="flex-1 input resize-none"
                    rows={2}
                    disabled={loading}
                />
                <button
                    onClick={handleSend}
                    disabled={loading || !input.trim()}
                    className="btn-primary px-4 self-end"
                >
                    <Send className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
