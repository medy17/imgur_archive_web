interface HeaderProps {
    status: 'IDLE' | 'RUNNING' | 'COMPLETE';
    activeCount?: number;
}

export function Header({ status, activeCount }: HeaderProps) {
    const statusText = status === 'RUNNING' && activeCount !== undefined
        ? `RUNNING (${activeCount} active)`
        : status;

    return (
        <header className="flex justify-between items-center pb-6 border-b border-zinc-800 mb-6 shrink-0">
            <div>
                <h1 className="text-xl font-bold tracking-tighter text-zinc-100 uppercase">
                    Imgur <span className="text-accent-500">Hunter</span> // Tiles
                </h1>
                <p className="text-xs text-zinc-500">Batch Processor with Preview</p>
            </div>
            <div className="text-right">
                <div className="text-xs font-bold text-zinc-400">STATUS</div>
                <div className="text-sm text-accent-500">{statusText}</div>
            </div>
        </header>
    );
}
