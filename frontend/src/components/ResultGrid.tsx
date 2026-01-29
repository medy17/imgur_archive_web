import { useState } from 'react';
import type { Result } from '../types';

interface ResultGridProps {
    results: Result[];
    expandedIds: Set<string>;
    onToggleExpand: (id: string) => void;
}

export function ResultGrid({ results, expandedIds, onToggleExpand }: ResultGridProps) {
    if (results.length === 0) {
        return (
            <div className="text-center text-zinc-700 py-10 text-xs italic">
                Queue is empty. Feed me URLs.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 p-2">
            {results.map((result) => (
                <GridCard
                    key={result.id}
                    result={result}
                    isExpanded={expandedIds.has(result.id)}
                    onToggleExpand={() => onToggleExpand(result.id)}
                />
            ))}
        </div>
    );
}

interface GridCardProps {
    result: Result;
    isExpanded: boolean;
    onToggleExpand: () => void;
}

function GridCard({ result, isExpanded, onToggleExpand }: GridCardProps) {
    const [imageError, setImageError] = useState(false);

    const getStatusColor = () => {
        switch (result.status) {
            case 'success': return 'border-emerald-500/50';
            case 'error': return 'border-red-500/50';
            case 'loading': return 'border-amber-500/50';
            default: return 'border-zinc-700';
        }
    };

    const formatType = (type?: string) => {
        if (!type) return '';
        return type.replace('video/', '').replace('image/', '').toUpperCase();
    };

    return (
        <div className={`bg-zinc-900 border-2 ${getStatusColor()} rounded overflow-hidden group`}>
            {/* Thumbnail Area */}
            <div
                className="aspect-square bg-zinc-950 relative cursor-pointer"
                onClick={onToggleExpand}
            >
                {result.status === 'success' && result.archiveUrl && !imageError ? (
                    result.type?.startsWith('video') ? (
                        <video
                            src={result.archiveUrl}
                            className="w-full h-full object-cover"
                            muted
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <img
                            src={result.archiveUrl}
                            alt="Thumbnail"
                            className="w-full h-full object-cover"
                            onError={() => setImageError(true)}
                        />
                    )
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        {result.status === 'loading' && <span className="spinner" />}
                        {result.status === 'queued' && <span className="text-zinc-600 text-xs">Queued</span>}
                        {result.status === 'error' && <span className="text-red-500 text-xs">✕</span>}
                        {imageError && <span className="text-zinc-600 text-xs">No preview</span>}
                    </div>
                )}

                {/* Type Badge */}
                {result.type && (
                    <span className="absolute top-1 right-1 bg-black/70 text-[8px] font-bold px-1.5 py-0.5 rounded text-zinc-300">
                        {formatType(result.type)}
                    </span>
                )}
            </div>

            {/* Info Bar */}
            <div className="p-2 text-[10px] truncate text-zinc-500">
                #{result.index} · {result.url.substring(0, 20)}...
            </div>

            {/* Expanded Preview */}
            {isExpanded && result.status === 'success' && result.archiveUrl && (
                <div className="p-2 border-t border-zinc-800 bg-zinc-950">
                    <a
                        href={result.archiveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-accent-500 hover:underline"
                    >
                        Open in Archive →
                    </a>
                </div>
            )}
        </div>
    );
}
