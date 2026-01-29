import type { Result } from '../types';
import { ResultItem } from './ResultItem';

interface ResultsTableProps {
    results: Result[];
    expandedIds: Set<string>;
    onToggleExpand: (id: string) => void;
}

export function ResultsTable({ results, expandedIds, onToggleExpand }: ResultsTableProps) {
    return (
        <div className="flex flex-col min-h-0">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-zinc-950 border border-zinc-800 text-[10px] uppercase font-bold text-zinc-500 sticky top-0 z-10">
                <div className="col-span-1">#</div>
                <div className="col-span-2">ID</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-5">Status</div>
                <div className="col-span-2 text-right">Preview</div>
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto space-y-2 py-2">
                {results.length === 0 ? (
                    <div className="text-center text-zinc-700 py-10 text-xs italic">
                        Queue is empty. Feed me URLs.
                    </div>
                ) : (
                    results.map((result) => (
                        <ResultItem
                            key={result.id}
                            result={result}
                            isExpanded={expandedIds.has(result.id)}
                            onToggleExpand={() => onToggleExpand(result.id)}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
