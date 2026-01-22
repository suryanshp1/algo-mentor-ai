import Editor from '@monaco-editor/react';
import { Loader } from 'lucide-react';

interface CodeEditorProps {
    language: string;
    value: string;
    onChange: (value: string | undefined) => void;
    readOnly?: boolean;
}

export default function CodeEditor({ language, value, onChange, readOnly = false }: CodeEditorProps) {
    return (
        <div className="h-full w-full bg-[#1e1e1e] rounded-lg overflow-hidden border border-white/10">
            <Editor
                height="100%"
                language={language.toLowerCase()}
                value={value}
                onChange={onChange}
                theme="vs-dark"
                options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    readOnly,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 16, bottom: 16 },
                }}
                loading={
                    <div className="flex items-center justify-center h-full text-gray-400 gap-2">
                        <Loader className="w-4 h-4 animate-spin" />
                        <span>Loading editor...</span>
                    </div>
                }
            />
        </div>
    );
}
