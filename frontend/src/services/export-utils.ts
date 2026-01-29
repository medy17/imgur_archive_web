import type { Result } from '../types';

function getSuccessResults(results: Result[]) {
    return results.filter(r => r.status === 'success' && r.archiveUrl);
}

export async function copyLinkList(results: Result[]): Promise<number> {
    const successResults = getSuccessResults(results);

    if (successResults.length === 0) {
        return 0;
    }

    const urls = successResults.map(r => r.archiveUrl).join('\r\n');
    await navigator.clipboard.writeText(urls);
    return successResults.length;
}
