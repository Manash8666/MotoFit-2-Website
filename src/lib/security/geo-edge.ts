export const GEO_COOKIE_NAME = 'motofit_ahmedabad_verified';
const GEO_COOKIE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Primary coordinates in Ahmedabad (Central + Shop No 9 Chandkheda)
const AHMEDABAD_CORE = { lat: 23.0225, lng: 72.5714 };
const SHOP_CHANDKHEDA = { lat: 23.109, lng: 72.593 };
const MAX_RADIUS_KM = 35;

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isPointInAhmedabad(lat: number, lng: number): boolean {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    const distCore = haversineKm(lat, lng, AHMEDABAD_CORE.lat, AHMEDABAD_CORE.lng);
    const distShop = haversineKm(lat, lng, SHOP_CHANDKHEDA.lat, SHOP_CHANDKHEDA.lng);
    return distCore <= MAX_RADIUS_KM || distShop <= MAX_RADIUS_KM;
}

export function isAhmedabadCityName(rawCity: string | null | undefined): boolean {
    if (!rawCity) return false;
    const decoded = decodeURIComponent(rawCity).trim().toLowerCase();
    return /\b(ahmedabad|ahmadabad|chandkheda|motera|sabarmati|ranip|bopal|gota|sanand)\b/i.test(
        decoded
    );
}

export function isVerifiedSearchOrAiBot(userAgent: string | null | undefined): boolean {
    if (!userAgent) return false;
    return /(Googlebot|AdsBot-Google|Google-InspectionTool|Google-Extended|Bingbot|Applebot|OAI-SearchBot|GPTBot|ChatGPT-User|PerplexityBot|ClaudeBot|anthropic-ai)/i.test(
        userAgent
    );
}

function getEdgeSecret(): string | null {
    const raw =
        process.env.ADMIN_SESSION_SECRET ||
        process.env.ADMIN_SECRET ||
        process.env.CRON_SECRET ||
        process.env.OPENROUTER_API_KEY ||
        process.env.OPENAI_API_KEY;
    if (!raw) {
        if (process.env.NODE_ENV === 'production') return null;
        return 'dev-only-ahmedabad-geo-secret';
    }
    return `motofit-geo:${raw}`;
}

function toBase64Url(bytes: Uint8Array): string {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function computeHmac(payload: string, secret: string): Promise<string> {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
    return toBase64Url(new Uint8Array(sig));
}

export async function signAhmedabadGeoCookie(): Promise<{ value: string; maxAge: number } | null> {
    const secret = getEdgeSecret();
    if (!secret) return null;
    const exp = Date.now() + GEO_COOKIE_TTL_MS;
    const payload = `ahd.${exp}`;
    const sig = await computeHmac(payload, secret);
    return { value: `${payload}.${sig}`, maxAge: Math.floor(GEO_COOKIE_TTL_MS / 1000) };
}

export async function verifyAhmedabadGeoCookie(token: string | undefined): Promise<boolean> {
    if (!token) return false;
    const secret = getEdgeSecret();
    if (!secret) return false;
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'ahd') return false;
    const exp = Number(parts[1]);
    if (!Number.isFinite(exp) || Date.now() > exp) return false;
    const expected = await computeHmac(`${parts[0]}.${parts[1]}`, secret);
    if (expected.length !== parts[2].length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) {
        diff |= expected.charCodeAt(i) ^ parts[2].charCodeAt(i);
    }
    return diff === 0;
}
