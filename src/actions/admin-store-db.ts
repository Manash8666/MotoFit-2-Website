'use server';

/**
 * admin-store-db.ts
 * Server actions for reading and writing admin data (stats, leaderboard, projects)
 * to Neon Postgres. Write operations strictly verify the signed HttpOnly admin session.
 */

import { sql } from '@vercel/postgres';
import type { WorkshopStats, DynoEntry, ProjectEntry } from '@/services/mansi/agents/admin-store';
import { getVerifiedAdminSession } from '@/lib/security/auth';
import { sanitizePlainText } from '@/lib/security/sanitize';

const DEFAULT_STATS: WorkshopStats = {
    bikesServiced: 5370,
    googleReviews: 162,
    googleReviewsScore: 4.7,
    engineRebuilds: 240,
    satisfactionPercent: 98,
};

const DEFAULT_LEADERBOARD: DynoEntry[] = [
    { rank: 1, bike: "RE Thunderbird 350", owner: "Utsav U.", mods: "Custom Rebuild", gain: "-", total: "-" },
    { rank: 2, bike: "Yezdi Scrambler 400", owner: "Sai Dinesh.", mods: "Engine Rebuild", gain: "-", total: "-" },
    { rank: 3, bike: "KTM Duke 200", owner: "Palanpur.", mods: "Restoration Rebuild", gain: "-", total: "-" },
    { rank: 4, bike: "RE Classic 350", owner: "Manash Dash", mods: "BS4 to BS6 Upgrade Build", gain: "-", total: "-" },
    { rank: 5, bike: "RE Classic 350", owner: "Ajay Sir.", mods: "BS4 Accidental Restoration Rebuild", gain: "-", total: "-" },
];

const DEFAULT_PROJECTS: ProjectEntry[] = [
    { name: 'Royal Enfield 650 Twins', date: 'Jan 2026', status: 'Complete', type: 'Major Service' },
    { name: 'KTM Duke 390', date: 'Dec 2025', status: 'Delivered', type: 'Engine Rebuild' },
    { name: 'Triumph Street Triple', date: 'Dec 2025', status: 'Complete', type: 'Crash Repair' },
];

const ALLOWED_STAT_KEYS: ReadonlySet<keyof WorkshopStats> = new Set([
    'bikesServiced',
    'googleReviews',
    'googleReviewsScore',
    'engineRebuilds',
    'satisfactionPercent',
]);

// ─── WORKSHOP STATS ───────────────────────────────────────────────────────────

export async function getStatsFromDB(): Promise<WorkshopStats> {
    if (!process.env.POSTGRES_URL) return DEFAULT_STATS;
    try {
        const { rows } = await sql`SELECT key, value FROM motofit_admin_stats`;
        if (!rows.length) return DEFAULT_STATS;

        const map: Record<string, number> = {};
        rows.forEach(r => { map[r.key] = parseFloat(r.value); });

        return {
            bikesServiced: map['bikesServiced'] ?? DEFAULT_STATS.bikesServiced,
            googleReviews: map['googleReviews'] ?? DEFAULT_STATS.googleReviews,
            googleReviewsScore: map['googleReviewsScore'] ?? DEFAULT_STATS.googleReviewsScore,
            engineRebuilds: map['engineRebuilds'] ?? DEFAULT_STATS.engineRebuilds,
            satisfactionPercent: map['satisfactionPercent'] ?? DEFAULT_STATS.satisfactionPercent,
        };
    } catch (e: any) {
        console.error('[AdminDB] getStats failed:', e.message);
        return DEFAULT_STATS;
    }
}

export async function updateStatInDB(key: keyof WorkshopStats, value: number): Promise<{ success: boolean; error?: string }> {
    const session = getVerifiedAdminSession();
    if (!session.valid) {
        return { success: false, error: 'Unauthorized admin session' };
    }
    if (!ALLOWED_STAT_KEYS.has(key) || typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 10_000_000) {
        return { success: false, error: 'Invalid stat key or value' };
    }

    if (!process.env.POSTGRES_URL) return { success: true };

    try {
        await sql`
            INSERT INTO motofit_admin_stats (key, value, updated_at)
            VALUES (${key}, ${value.toString()}, NOW())
            ON CONFLICT (key) DO UPDATE SET value = ${value.toString()}, updated_at = NOW()
        `;
        return { success: true };
    } catch (e: any) {
        console.error('[AdminDB] updateStat failed:', e.message);
        return { success: false, error: 'Database update failed' };
    }
}

// ─── DYNO LEADERBOARD ─────────────────────────────────────────────────────────

export async function getLeaderboardFromDB(): Promise<DynoEntry[]> {
    if (!process.env.POSTGRES_URL) return DEFAULT_LEADERBOARD;
    try {
        const { rows } = await sql`
            SELECT rank, bike, owner, mods, gain, total
            FROM motofit_dyno_leaderboard
            ORDER BY rank ASC
        `;
        return rows.length > 0 ? (rows as DynoEntry[]) : DEFAULT_LEADERBOARD;
    } catch (e: any) {
        console.error('[AdminDB] getLeaderboard failed:', e.message);
        return DEFAULT_LEADERBOARD;
    }
}

export async function upsertLeaderboardEntryInDB(entry: DynoEntry): Promise<{ success: boolean; error?: string }> {
    const session = getVerifiedAdminSession();
    if (!session.valid) {
        return { success: false, error: 'Unauthorized admin session' };
    }

    const rank = Number(entry.rank);
    if (!Number.isInteger(rank) || rank < 1 || rank > 50) {
        return { success: false, error: 'Invalid leaderboard rank' };
    }

    const bike = sanitizePlainText(entry.bike, 100);
    const owner = sanitizePlainText(entry.owner, 80);
    const mods = sanitizePlainText(entry.mods, 160);
    const gain = sanitizePlainText(entry.gain, 40);
    const total = sanitizePlainText(entry.total, 40);

    if (!bike || !owner) {
        return { success: false, error: 'Bike and owner are required' };
    }

    if (!process.env.POSTGRES_URL) return { success: true };

    try {
        await sql`
            INSERT INTO motofit_dyno_leaderboard (rank, bike, owner, mods, gain, total, updated_at)
            VALUES (${rank}, ${bike}, ${owner}, ${mods}, ${gain}, ${total}, NOW())
            ON CONFLICT (rank) DO UPDATE SET
                bike = ${bike},
                owner = ${owner},
                mods = ${mods},
                gain = ${gain},
                total = ${total},
                updated_at = NOW()
        `;
        return { success: true };
    } catch (e: any) {
        console.error('[AdminDB] upsertLeaderboardEntry failed:', e.message);
        return { success: false, error: 'Database update failed' };
    }
}

// ─── FEATURED PROJECTS ────────────────────────────────────────────────────────

export async function getProjectsFromDB(): Promise<ProjectEntry[]> {
    if (!process.env.POSTGRES_URL) return DEFAULT_PROJECTS;
    try {
        const { rows } = await sql`
            SELECT name, date, status, type
            FROM motofit_featured_projects
            ORDER BY created_at DESC
            LIMIT 6
        `;
        return rows.length > 0 ? (rows as ProjectEntry[]) : DEFAULT_PROJECTS;
    } catch (e: any) {
        console.error('[AdminDB] getProjects failed:', e.message);
        return DEFAULT_PROJECTS;
    }
}

export async function addProjectToDB(project: ProjectEntry): Promise<{ success: boolean; error?: string }> {
    const session = getVerifiedAdminSession();
    if (!session.valid) {
        return { success: false, error: 'Unauthorized admin session' };
    }

    const name = sanitizePlainText(project.name, 100);
    const date = sanitizePlainText(project.date, 40);
    const status = sanitizePlainText(project.status, 40);
    const type = sanitizePlainText(project.type, 80);

    if (!name || !type) {
        return { success: false, error: 'Project name and type are required' };
    }

    if (!process.env.POSTGRES_URL) return { success: true };

    try {
        await sql`
            INSERT INTO motofit_featured_projects (name, date, status, type, created_at)
            VALUES (${name}, ${date}, ${status}, ${type}, NOW())
        `;
        await sql`
            DELETE FROM motofit_featured_projects
            WHERE id NOT IN (
                SELECT id FROM motofit_featured_projects ORDER BY created_at DESC LIMIT 6
            )
        `;
        return { success: true };
    } catch (e: any) {
        console.error('[AdminDB] addProject failed:', e.message);
        return { success: false, error: 'Database update failed' };
    }
}
