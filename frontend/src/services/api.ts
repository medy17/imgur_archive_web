import type { ApiResponse } from '../types';

const WORKER_URL = import.meta.env.VITE_WORKER_URL;

export async function fetchArchive(url: string): Promise<ApiResponse> {
    const response = await fetch(`${WORKER_URL}?url=${encodeURIComponent(url)}`);
    return response.json();
}
