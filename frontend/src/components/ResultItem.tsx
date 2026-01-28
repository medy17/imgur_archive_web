import { useState } from 'react';
import type { Result } from '../types';

interface ResultItemProps {
    result: Result;
}

export function ResultItem({ result }: ResultItemProps) {
    const [showPreview, setShowPreview] = useState(false);

    const getTypeColor = (type?: string) => {
        if (!type) return 'text-zinc-500';
        if (type.includes('mp4')) return 'text-emerald-400 font-bold';
        if (type.includes('png')) return 'text-blue-400';
        return 'text-zinc-500';
    };

    const formatType = (type?: string) => {
        if (!type) return '-';
        return type.replace('video/', '').replace('image/', '').toUpperCase();
    };

    const getRowClass = () => {
        if (result.status === 'error') return 'border-danger-900/30 bg-danger-900/5';
        if (result.status === 'success') return 'bg-zinc-900';
        return '';
    };

    return (
        <div className={`group border border-zinc-800 bg-zinc-950/30 transition-all hover:border-zinc-700 ${getRowClass()}`}>
            {/* Header Row */}
            <div className="grid grid-cols-12 gap-2 px-3 py-3 text-xs items-center">
                <div className="col-span-1 text-zinc-600 font-mono">{result.index}</div>
                <div className="col-span-2 text-zinc-400 truncate">
                    {result.url.substring(0, 15)}...
                </div>
                <div className={`col-span-2 font-mono ${getTypeColor(result.type)}`}>
                    {formatType(result.type)}
                </div>
                <div className={`col-span-5 truncate ${result.status === 'loading' ? 'text-accent-500 font-bold flex items-center' :
                    result.status === 'error' ? 'text-danger-500 text-[10px]' :
                        'text-zinc-400'
                    }`}>
                    {result.status === 'loading' && (
                        <>
                            <span className="spinner mr-2" />
                            Searching...
                        </>
                    )}
                    {result.status === 'queued' && 'Queued'}
                    {result.status === 'success' && 'Ready'}
                    {result.status === 'error' && result.error}
                </div>
                <div className="col-span-2 text-right flex justify-end gap-2">
                    {result.status === 'success' && (
                        <button
                            onClick={() => setShowPreview(!showPreview)}
                            className={`text-[10px] font-bold border px-3 py-1 transition-colors ${showPreview
                                ? 'text-zinc-100 bg-zinc-700 border-zinc-700'
                                : 'border-accent-500/50 text-accent-500 hover:bg-accent-500 hover:text-black'
                                }`}
                        >
                            {showPreview ? 'CLOSE' : 'PREVIEW'}
                        </button>
                    )}
                    {result.status === 'error' && (
                        <span className="text-zinc-700 text-[10px]">FAILED</span>
                    )}
                </div>
            </div>

            {/* Preview Box */}
            {showPreview && result.archiveUrl && (
                <div className="border-t border-zinc-800 bg-zinc-900/50 p-4">
                    <div className="flex flex-col items-center justify-center gap-2">
                        <div className="checkerboard max-w-full rounded shadow-lg overflow-hidden border border-zinc-700">
                            {result.type?.startsWith('video') ? (
                                <video
                                    src={result.archiveUrl}
                                    controls
                                    autoPlay
                                    loop
                                    muted
                                    className="max-h-[400px] max-w-full block"
                                />
                            ) : (
                                <img
                                    src={result.archiveUrl}
                                    loading="lazy"
                                    className="max-h-[400px] max-w-full block"
                                    alt="Archived content"
                                />
                            )}
                        </div>
                        <div className="flex gap-4 mt-2">
                            <a
                                href={result.archiveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] uppercase font-bold text-zinc-400 hover:text-white border border-zinc-700 px-2 py-1 bg-zinc-800 hover:bg-zinc-700 transition-colors"
                            >
                                Open Source
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
