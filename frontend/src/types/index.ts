export interface Job {
    id: string;
    url: string;
    index: number;
}

export interface Result {
    id: string;
    url: string;
    index: number;
    status: 'queued' | 'loading' | 'success' | 'error';
    archiveUrl?: string;
    type?: string;
    error?: string;
}

export interface ApiResponse {
    success: boolean;
    id?: string;
    url?: string;
    type?: string;
    original?: string;
    error?: string;
}
