interface StatsProps {
    success: number;
    fail: number;
}

export function Stats({ success, fail }: StatsProps) {
    return (
        <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-zinc-900 border border-zinc-800 p-2">
                <div className="text-[10px] text-zinc-500 uppercase">Found</div>
                <div className="text-xl font-bold text-success-500">{success}</div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 p-2">
                <div className="text-[10px] text-zinc-500 uppercase">Dead</div>
                <div className="text-xl font-bold text-danger-500">{fail}</div>
            </div>
        </div>
    );
}
