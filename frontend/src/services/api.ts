import type { ApiResponse } from '../types';

const WORKER_URL = import.meta.env.VITE_WORKER_URL;

export async function fetchArchive(url: string): Promise<ApiResponse> {
    const response = await fetch(`${WORKER_URL}?url=${encodeURIComponent(url)}`);
    return response.json();
}

export async function checkHealth(): Promise<boolean> {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(WORKER_URL, {
            signal: controller.signal,
            method: 'GET'
        });
        clearTimeout(timeoutId);

        // A 400 with our expected error message means the API is healthy
        return response.status === 400 || response.ok;
    } catch {
        return false;
    }
}
