import { useState, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { UrlInput } from './components/UrlInput';
import { Stats } from './components/Stats';
import { ResultsTable } from './components/ResultsTable';
import type { Result } from './types';
import { fetchArchive } from './services/api';

const MAX_CONCURRENT = 3;

function App() {
  const [results, setResults] = useState<Result[]>([]);
  const [stats, setStats] = useState({ success: 0, fail: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [activeCount, setActiveCount] = useState(0);

  const queueRef = useRef<Result[]>([]);
  const activeRef = useRef(0);
  const indexRef = useRef(0);

  const processQueue = useCallback(async () => {
    while (activeRef.current < MAX_CONCURRENT && queueRef.current.length > 0) {
      const job = queueRef.current.shift()!;
      activeRef.current++;
      setActiveCount(activeRef.current);

      // Update status to loading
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

        // Continue processing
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
    indexRef.current = 0;
    queueRef.current = [];
  }, [isRunning]);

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

        {/* Right: Results Table */}
        <ResultsTable results={results} />
      </main>
    </div>
  );
}

export default App;
