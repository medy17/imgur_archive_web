interface Env {
    ALLOWED_ORIGIN?: string;
}

interface CdxRow {
    timestamp: string;
    original: string;
    mimetype: string;
}

interface ApiResponse {
    success: boolean;
    id?: string;
    url?: string;
    type?: string;
    original?: string;
    error?: string;
}

// Regex for extracting Imgur IDs from various URL formats
const IMGUR_ID_REGEX = /(?:i\.)?imgur\.(?:com|io)\/(?:a\/|gallery\/|t\/[^/]+\/)?([a-zA-Z0-9]{5,7})/;

function extractImgurId(url: string): string | null {
    const match = url.match(IMGUR_ID_REGEX);
    return match ? match[1] : null;
}

function getCorsHeaders(env: Env): Record<string, string> {
    return {
        "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
    };
}

function jsonResponse(data: ApiResponse, status: number, corsHeaders: Record<string, string>): Response {
    return new Response(JSON.stringify(data), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}

async function fetchArchiveData(imgurId: string, signal: AbortSignal): Promise<CdxRow[]> {
    const cdxUrl = `https://web.archive.org/cdx/search/cdx?url=i.imgur.com/${imgurId}*&output=json&collapse=urlkey&fl=timestamp,original,mimetype`;

    const response = await fetch(cdxUrl, { signal });

    if (!response.ok) {
        throw new Error("Wayback Machine is having a laugh (API Error).");
    }

    const data = await response.json() as string[][];

    // First row is headers, rest are data
    if (data.length <= 1) {
        throw new Error("No archive found. It's gone, mate.");
    }

    return data.slice(1).map(row => ({
        timestamp: row[0],
        original: row[1],
        mimetype: row[2],
    }));
}

function selectBestMedia(rows: CdxRow[]): CdxRow | null {
    // Filter for actual media types, ignore HTML
    const mediaRows = rows.filter(
        row => row.mimetype.startsWith("image/") || row.mimetype.startsWith("video/")
    );

    if (mediaRows.length === 0) return null;

    // Prefer video over image (usually higher quality/more content)
    const videoRows = mediaRows.filter(row => row.mimetype.startsWith("video/"));

    // Get most recent (last in list) - video if available, otherwise any media
    return videoRows.length > 0
        ? videoRows[videoRows.length - 1]
        : mediaRows[mediaRows.length - 1];
}

export default {
    async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
        const corsHeaders = getCorsHeaders(env);

        // Handle CORS preflight
        if (request.method === "OPTIONS") {
            return new Response(null, { headers: corsHeaders });
        }

        // Only accept GET requests
        if (request.method !== "GET") {
            return jsonResponse({ success: false, error: "Method not allowed" }, 405, corsHeaders);
        }

        // Check cache first
        const cache = caches.default;
        const cacheKey = new Request(request.url, { method: "GET" });
        const cachedResponse = await cache.match(cacheKey);

        if (cachedResponse) {
            return cachedResponse;
        }

        try {
            const url = new URL(request.url);
            const targetUrl = url.searchParams.get("url");

            if (!targetUrl) {
                return jsonResponse({ success: false, error: "Give me a URL, you muppet." }, 400, corsHeaders);
            }

            const imgurId = extractImgurId(targetUrl);

            if (!imgurId) {
                return jsonResponse({ success: false, error: "That's not a valid Imgur URL, is it?" }, 400, corsHeaders);
            }

            // Pass abort signal to cancel fetch if client disconnects
            const archiveData = await fetchArchiveData(imgurId, request.signal);
            const bestMatch = selectBestMedia(archiveData);

            if (!bestMatch) {
                return jsonResponse(
                    { success: false, error: "Found the link, but no valid media files were saved." },
                    404,
                    corsHeaders
                );
            }

            // Construct the archive playback URL
            const archiveLink = `https://web.archive.org/web/${bestMatch.timestamp}if_/${bestMatch.original}`;

            const response = jsonResponse({
                success: true,
                id: imgurId,
                url: archiveLink,
                type: bestMatch.mimetype,
                original: bestMatch.original,
            }, 200, corsHeaders);

            // Cache successful responses for 1 hour (archived content doesn't change)
            response.headers.set("Cache-Control", "public, max-age=3600");
            ctx.waitUntil(cache.put(cacheKey, response.clone()));

            return response;

        } catch (err) {
            // Don't cache errors
            const message = err instanceof Error ? err.message : "Unknown error";
            return jsonResponse({ success: false, error: message }, 500, corsHeaders);
        }
    },
};
