import { useEffect, useState } from 'react';
import { checkHealth } from '../services/api';

interface HeaderProps {
    status: 'IDLE' | 'RUNNING' | 'COMPLETE';
    activeCount?: number;
}

export function Header({ status, activeCount }: HeaderProps) {
    const [apiHealth, setApiHealth] = useState<'checking' | 'healthy' | 'unhealthy'>('checking');

    useEffect(() => {
        checkHealth().then(healthy => {
            setApiHealth(healthy ? 'healthy' : 'unhealthy');
        });

        // Recheck every 30 seconds
        const interval = setInterval(() => {
            checkHealth().then(healthy => {
                setApiHealth(healthy ? 'healthy' : 'unhealthy');
            });
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    const statusText = status === 'RUNNING' && activeCount !== undefined
        ? `RUNNING (${activeCount} active)`
        : status;

    const healthColor = apiHealth === 'healthy'
        ? 'bg-emerald-500'
        : apiHealth === 'unhealthy'
            ? 'bg-red-500'
            : 'bg-zinc-500 animate-pulse';

    const healthTitle = apiHealth === 'healthy'
        ? 'API is online'
        : apiHealth === 'unhealthy'
            ? 'API is offline or unreachable'
            : 'Checking API status...';

    return (
        <header className="flex justify-between items-center pb-6 border-b border-zinc-800 mb-6 shrink-0">
            <div className="flex items-center gap-3">
                {/* API Health Indicator */}
                <div
                    className={`w-2.5 h-2.5 rounded-full ${healthColor}`}
                    title={healthTitle}
                />
                <div>
                    <h1 className="text-xl font-bold tracking-tighter text-zinc-100 uppercase">
                        Imgur <span className="text-accent-500">Hunter</span> // Tiles
                    </h1>
                    <p className="text-xs text-zinc-500">Batch Processor with Preview</p>
                </div>
            </div>
            <div className="text-right">
                <div className="text-xs font-bold text-zinc-400">STATUS</div>
                <div className="text-sm text-accent-500">{statusText}</div>
            </div>
        </header>
    );
}
