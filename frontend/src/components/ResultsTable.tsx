import type { Result } from '../types';
import { ResultItem } from './ResultItem';

interface ResultsTableProps {
    results: Result[];
}

export function ResultsTable({ results }: ResultsTableProps) {
    return (
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 flex flex-col min-h-0">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase font-bold text-zinc-500 sticky top-0 z-10">
                <div className="col-span-1">#</div>
                <div className="col-span-2">ID</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-5">Status</div>
                <div className="col-span-2 text-right">Preview</div>
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2 scroll-smooth">
                {results.length === 0 ? (
                    <div className="text-center text-zinc-700 py-10 text-xs italic">
                        Queue is empty. Feed me URLs.
                    </div>
                ) : (
                    results.map((result) => (
                        <ResultItem key={result.id} result={result} />
                    ))
                )}
            </div>
        </div>
    );
}
