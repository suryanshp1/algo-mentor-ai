import { useEffect, useRef, useState, useId } from 'react';
import mermaid from 'mermaid';

interface MermaidRendererProps {
    chart: string;
    className?: string;
}

export default function MermaidRenderer({ chart, className = '' }: MermaidRendererProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [svg, setSvg] = useState<string>('');
    const id = useId().replace(/:/g, ''); // Generate unique ID for the diagram

    useEffect(() => {
        mermaid.initialize({
            startOnLoad: true,
            theme: 'dark',
            securityLevel: 'loose',
            fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
            themeVariables: {
                primaryColor: '#6366f1',
                primaryTextColor: '#fff',
                primaryBorderColor: '#4f46e5',
                lineColor: '#10b981',
                secondaryColor: '#10b981',
                tertiaryColor: '#1a1a24',
                background: '#0a0a0f',
                mainBkg: '#12121a',
                secondBkg: '#1a1a24',
                textColor: '#e5e7eb',
                fontSize: '14px',
            },
        });

        const renderChart = async () => {
            try {
                const { svg } = await mermaid.render(`mermaid-${id}`, chart);
                setSvg(svg);
            } catch (error) {
                console.error('Failed to render mermaid chart:', error);
                // Fallback to displaying raw text if rendering fails
                setSvg(`<pre class="text-red-400 p-2">${error instanceof Error ? error.message : 'Detailed error check console'}</pre>`);
            }
        };

        if (chart) {
            renderChart();
        }
    }, [chart, id]);

    return (
        <div
            ref={containerRef}
            className={`mermaid-container ${className} overflow-x-auto p-4 bg-dark-elevated rounded-lg`}
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    );
}
