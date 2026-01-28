import { useState } from 'react';

interface UrlInputProps {
    onSubmit: (urls: string[]) => void;
    onClear: () => void;
    isRunning: boolean;
}

export function UrlInput({ onSubmit, onClear, isRunning }: UrlInputProps) {
    const [value, setValue] = useState('');

    const handleSubmit = () => {
        const lines = value.trim().split(/\r?\n/).filter(line => line.trim() !== '');
        if (lines.length > 0) {
            onSubmit(lines);
            setValue('');
        }
    };

    return (
        <div className="flex flex-col h-full bg-zinc-900 border border-zinc-800 p-1">
            <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="flex-1 w-full bg-transparent p-4 text-xs sm:text-sm text-zinc-300 placeholder-zinc-700 resize-none outline-none focus:bg-zinc-800/50 transition-colors"
                placeholder={"Paste URLs here (one per line)...\nimgur.com/a/abcde\ni.imgur.com/xyz123.jpg"}
            />

            <div className="bg-zinc-950 p-3 flex gap-2 border-t border-zinc-800">
                <button
                    onClick={handleSubmit}
                    disabled={isRunning}
                    className="flex-1 bg-zinc-100 hover:bg-accent-500 hover:text-black text-zinc-950 font-bold py-2 px-4 text-sm transition-colors uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isRunning ? 'Processing...' : 'Start Job'}
                </button>
                <button
                    onClick={onClear}
                    disabled={isRunning}
                    className="px-4 py-2 border border-zinc-700 text-zinc-500 hover:text-white hover:border-zinc-500 transition-colors text-xs font-bold uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Clear
                </button>
            </div>
        </div>
    );
}
