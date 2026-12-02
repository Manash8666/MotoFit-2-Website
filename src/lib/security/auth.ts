import crypto from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'motofit_admin_session';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

/**
 * Constant-time string comparison using SHA-256 digests to prevent timing side-channels
 * regardless of input length.
 */
export function timingSafeEqualStr(a: string, b: string): boolean {
    if (!a || !b) return false;
    const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
    const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
    return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Returns the HMAC signing secret derived from server-only environment variables.
 * Never falls back to a public or hardcoded literal in production.
 */
function getSigningKey(): string | null {
    const raw =
        process.env.ADMIN_SESSION_SECRET ||
        process.env.ADMIN_SECRET ||
        process.env.CRON_SECRET ||
        process.env.OPENROUTER_API_KEY ||
        process.env.OPENAI_API_KEY;

    if (!raw) {
        if (process.env.NODE_ENV === 'production') return null;
        return 'dev-only-ephemeral-motofit-signing-key';
    }
    return crypto.createHash('sha256').update(`motofit-hmac:${raw}`).digest('hex');
}

/**
 * Verify Bearer token or x-api-key header against configured server secrets.
 * Fails closed whenever secrets are unconfigured in production.
 */
export function isAuthorizedApiRequest(
    request: Request,
    allowedEnvSecrets: Array<string | undefined>
): boolean {
    const validSecrets = allowedEnvSecrets.filter((s): s is string => Boolean(s && s.trim()));
    if (validSecrets.length === 0) {
        return false;
    }

    const authHeader = request.headers.get('authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const apiKeyHeader = (request.headers.get('x-api-key') || request.headers.get('x-bridge-key') || '').trim();
    const provided = bearer || apiKeyHeader;

    if (!provided) return false;
    return validSecrets.some((secret) => timingSafeEqualStr(provided, secret));
}

/**
 * Sign and set an HttpOnly admin session cookie after verified login.
 */
export function issueAdminSessionCookie(userName: string): boolean {
    const key = getSigningKey();
    if (!key) return false;

    const exp = Date.now() + SESSION_TTL_MS;
    const payloadB64 = Buffer.from(JSON.stringify({ user: userName, exp }), 'utf8').toString('base64url');
    const sig = crypto.createHmac('sha256', key).update(payloadB64).digest('base64url');
    const token = `${payloadB64}.${sig}`;

    cookies().set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });
    return true;
}

/**
 * Verify the HttpOnly admin session cookie on protected Server Actions and API routes.
 */
export function getVerifiedAdminSession(): { valid: boolean; userName: string | null } {
    const key = getSigningKey();
    if (!key) return { valid: false, userName: null };

    const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
    if (!token || !token.includes('.')) return { valid: false, userName: null };

    const [payloadB64, sig] = token.split('.');
    if (!payloadB64 || !sig) return { valid: false, userName: null };

    const expectedSig = crypto.createHmac('sha256', key).update(payloadB64).digest('base64url');
    if (!timingSafeEqualStr(sig, expectedSig)) {
        return { valid: false, userName: null };
    }

    try {
        const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
        if (!decoded?.user || typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
            return { valid: false, userName: null };
        }
        return { valid: true, userName: String(decoded.user) };
    } catch {
        return { valid: false, userName: null };
    }
}

export function clearAdminSessionCookie(): void {
    cookies().delete(ADMIN_COOKIE_NAME);
}
