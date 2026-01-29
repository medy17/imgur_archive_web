import { useState, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { UrlInput } from './components/UrlInput';
import { Stats } from './components/Stats';
import { Toolbar } from './components/Toolbar';
import { ResultsTable } from './components/ResultsTable';
import { ResultGrid } from './components/ResultGrid';
import type { Result } from './types';
import { fetchArchive } from './services/api';
import { copyLinkList } from './services/export-utils';

const MAX_CONCURRENT = 3;

type ViewMode = 'list' | 'grid';

function App() {
    const [results, setResults] = useState<Result[]>([]);
    const [stats, setStats] = useState({ success: 0, fail: 0 });
    const [isRunning, setIsRunning] = useState(false);
    const [activeCount, setActiveCount] = useState(0);
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

    const queueRef = useRef<Result[]>([]);
    const activeRef = useRef(0);
    const indexRef = useRef(0);

    const processQueue = useCallback(async () => {
        while (activeRef.current < MAX_CONCURRENT && queueRef.current.length > 0) {
            const job = queueRef.current.shift()!;
            activeRef.current++;
            setActiveCount(activeRef.current);

            setResults(prev => prev.map(r =>
                r.id === job.id ? { ...r, status: 'loading' as const } : r
            ));

            try {
                const data = await fetchArchive(job.url);

                if (data.success) {
                    setResults(prev => prev.map(r =>
                        r.id === job.id ? {
                            ...r,
                            status: 'success' as const,
                            archiveUrl: data.url,
                            type: data.type,
                        } : r
                    ));
                    setStats(prev => ({ ...prev, success: prev.success + 1 }));
                } else {
                    throw new Error(data.error);
                }
            } catch (err) {
                setResults(prev => prev.map(r =>
                    r.id === job.id ? {
                        ...r,
                        status: 'error' as const,
                        error: err instanceof Error ? err.message : 'Unknown error',
                    } : r
                ));
                setStats(prev => ({ ...prev, fail: prev.fail + 1 }));
            } finally {
                activeRef.current--;
                setActiveCount(activeRef.current);

                if (queueRef.current.length > 0) {
                    processQueue();
                } else if (activeRef.current === 0) {
                    setIsRunning(false);
                }
            }
        }
    }, []);

    const handleSubmit = useCallback((urls: string[]) => {
        const newResults: Result[] = urls.map((url) => {
            indexRef.current++;
            return {
                id: `job-${indexRef.current}`,
                url: url.trim(),
                index: indexRef.current,
                status: 'queued' as const,
            };
        });

        setResults(prev => [...prev, ...newResults]);
        queueRef.current.push(...newResults);

        if (!isRunning) {
            setIsRunning(true);
            processQueue();
        }
    }, [isRunning, processQueue]);

    const handleClear = useCallback(() => {
        if (isRunning) return;
        setResults([]);
        setStats({ success: 0, fail: 0 });
        setExpandedIds(new Set());
        indexRef.current = 0;
        queueRef.current = [];
    }, [isRunning]);

    // Toggle individual expand
    const handleToggleExpand = useCallback((id: string) => {
        setExpandedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    }, []);

    // Expand/Close all
    const successIds = results.filter(r => r.status === 'success').map(r => r.id);
    const allExpanded = successIds.length > 0 && successIds.every(id => expandedIds.has(id));

    const handleToggleExpandAll = useCallback(() => {
        if (allExpanded) {
            setExpandedIds(new Set());
        } else {
            setExpandedIds(new Set(successIds));
        }
    }, [allExpanded, successIds]);

    // Retry failed
    const handleRetryFailed = useCallback(() => {
        const failedResults = results.filter(r => r.status === 'error');

        // Reset failed items to queued
        setResults(prev => prev.map(r =>
            r.status === 'error' ? { ...r, status: 'queued' as const, error: undefined } : r
        ));

        // Adjust stats
        setStats(prev => ({ ...prev, fail: 0 }));

        // Add to queue
        queueRef.current.push(...failedResults.map(r => ({ ...r, status: 'queued' as const })));

        if (!isRunning && failedResults.length > 0) {
            setIsRunning(true);
            processQueue();
        }
    }, [results, isRunning, processQueue]);

    // Copy Links
    const handleCopyLinks = useCallback(async () => {
        const count = await copyLinkList(results);
        if (count > 0) {
            alert(`Copied ${count} links!`);
        }
    }, [results]);

    const status = isRunning ? 'RUNNING' : (results.length > 0 && !isRunning ? 'COMPLETE' : 'IDLE');

    return (
        <div className="h-screen flex flex-col p-4 sm:p-8 font-mono overflow-hidden bg-zinc-950 text-zinc-300 antialiased">
            <Header status={status} activeCount={activeCount} />

            <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden min-h-0">
                {/* Left: Input Panel */}
                <div className="flex flex-col gap-4 min-h-0">
                    <UrlInput
                        onSubmit={handleSubmit}
                        onClear={handleClear}
                        isRunning={isRunning}
                    />
                    <Stats success={stats.success} fail={stats.fail} />
                </div>

                {/* Right: Results */}
                <div className="lg:col-span-2 flex flex-col min-h-0 bg-zinc-900 border border-zinc-800">
                    <Toolbar
                        results={results}
                        viewMode={viewMode}
                        allExpanded={allExpanded}
                        onToggleExpandAll={handleToggleExpandAll}
                        onRetryFailed={handleRetryFailed}
                        onCopyLinks={handleCopyLinks}
                        onViewModeChange={setViewMode}
                    />

                    <div className="flex-1 overflow-y-auto">
                        {viewMode === 'list' ? (
                            <ResultsTable
                                results={results}
                                expandedIds={expandedIds}
                                onToggleExpand={handleToggleExpand}
                            />
                        ) : (
                            <ResultGrid
                                results={results}
                                expandedIds={expandedIds}
                                onToggleExpand={handleToggleExpand}
                            />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default App;
