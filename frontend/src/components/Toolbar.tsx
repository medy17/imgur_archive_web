import type { Result } from '../types';

type ViewMode = 'list' | 'grid';

interface ToolbarProps {
    results: Result[];
    viewMode: ViewMode;
    allExpanded: boolean;
    onToggleExpandAll: () => void;
    onRetryFailed: () => void;
    onCopyLinks: () => void;
    onViewModeChange: (mode: ViewMode) => void;
}

export function Toolbar({
    results,
    viewMode,
    allExpanded,
    onToggleExpandAll,
    onRetryFailed,
    onCopyLinks,
    onViewModeChange,
}: ToolbarProps) {
    const successCount = results.filter(r => r.status === 'success').length;
    const failedCount = results.filter(r => r.status === 'error').length;

    const buttonClass = "px-3 py-1.5 text-[10px] font-bold uppercase border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed";
    const activeButtonClass = "px-3 py-1.5 text-[10px] font-bold uppercase border border-accent-500/50 text-accent-500 bg-accent-500/10";

    return (
        <div className="flex flex-wrap items-center gap-2 p-3 bg-zinc-900 border border-zinc-800 mb-4">
            {/* Expand/Close All */}
            <button
                onClick={onToggleExpandAll}
                disabled={successCount === 0}
                className={buttonClass}
                title={allExpanded ? "Close all previews" : "Expand all previews"}
            >
                {allExpanded ? '⊟ Close All' : '⊞ Expand All'}
            </button>

            {/* Retry Failed */}
            <button
                onClick={onRetryFailed}
                disabled={failedCount === 0}
                className={buttonClass}
                title="Retry all failed items"
            >
                ↻ Retry Failed {failedCount > 0 && `(${failedCount})`}
            </button>

            <div className="w-px h-4 bg-zinc-700 mx-1" />

            {/* Copy Links */}
            <button
                onClick={onCopyLinks}
                disabled={successCount === 0}
                className={buttonClass}
                title="Copy links to clipboard"
            >
                📋 Copy {successCount > 0 && `(${successCount})`}
            </button>

            <div className="flex-1" />

            {/* View Mode Toggle */}
            <div className="flex gap-1">
                <button
                    onClick={() => onViewModeChange('list')}
                    className={viewMode === 'list' ? activeButtonClass : buttonClass}
                    title="List view"
                >
                    ☰ List
                </button>
                <button
                    onClick={() => onViewModeChange('grid')}
                    className={viewMode === 'grid' ? activeButtonClass : buttonClass}
                    title="Grid view"
                >
                    ⊞ Grid
                </button>
            </div>
        </div>
    );
}
