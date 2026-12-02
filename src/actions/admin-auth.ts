'use server';

import crypto from 'crypto';
import {
    timingSafeEqualStr,
    issueAdminSessionCookie,
    getVerifiedAdminSession,
    clearAdminSessionCookie,
} from '@/lib/security/auth';
import { checkRateLimit, getCallerIdentifier } from '@/lib/security/rate-limit';

// Domain-separated SHA-256 digests so no plaintext admin passphrases exist in source or bundles.
const ADMIN_HASHES: Array<{ hash: string; userName: string }> = [
    {
        hash: 'c0e300bc45f354f69f1228a53e545bcc09fa68cbce517f7043669b7b7ee392a3',
        userName: 'Samael',
    },
    {
        hash: '880a4f1b51b879a57b55a9e01e580b7728b6077795dda3367c217b00eaf8b3a0',
        userName: 'Akshat',
    },
];

function digestPassphrase(passphrase: string): string {
    return crypto
        .createHash('sha256')
        .update(`motofit2-admin:${passphrase}`, 'utf8')
        .digest('hex');
}

export async function verifyAdminSecret(passphrase: string) {
    const caller = getCallerIdentifier();
    const limit = checkRateLimit('admin-auth', caller, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
        return {
            success: false,
            userName: null,
            error: `Too many failed attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} min.`,
        };
    }

    const trimmed = typeof passphrase === 'string' ? passphrase.trim() : '';
    if (!trimmed) {
        return { success: false, userName: null };
    }

    // Allow environment variable overrides for credential rotation
    if (process.env.ADMIN_PASSPHRASE_SAMAEL && timingSafeEqualStr(trimmed, process.env.ADMIN_PASSPHRASE_SAMAEL)) {
        issueAdminSessionCookie('Samael');
        return { success: true, userName: 'Samael' };
    }
    if (process.env.ADMIN_PASSPHRASE_AKSHAT && timingSafeEqualStr(trimmed, process.env.ADMIN_PASSPHRASE_AKSHAT)) {
        issueAdminSessionCookie('Akshat');
        return { success: true, userName: 'Akshat' };
    }
    if (process.env.ADMIN_SECRET && timingSafeEqualStr(trimmed, process.env.ADMIN_SECRET)) {
        issueAdminSessionCookie('Admin');
        return { success: true, userName: 'Admin' };
    }

    const candidateHash = digestPassphrase(trimmed);
    const matched = ADMIN_HASHES.find((entry) => timingSafeEqualStr(candidateHash, entry.hash));
    if (matched) {
        issueAdminSessionCookie(matched.userName);
        return { success: true, userName: matched.userName };
    }

    return { success: false, userName: null };
}

export async function getAdminSessionStatus() {
    return getVerifiedAdminSession();
}

export async function logoutAdminSession() {
    clearAdminSessionCookie();
    return { success: true };
}
