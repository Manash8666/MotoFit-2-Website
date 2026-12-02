import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import { isAuthorizedApiRequest, getVerifiedAdminSession } from '@/lib/security/auth';

export const dynamic = 'force-dynamic';

function checkBridgeAuth(request: Request): { configured: boolean; authorized: boolean } {
    const bridgeSecret = process.env.BRIDGE_SECRET;
    const adminSecret = process.env.ADMIN_SECRET;
    if (!bridgeSecret && !adminSecret) {
        return { configured: false, authorized: false };
    }
    const adminSession = getVerifiedAdminSession();
    const apiAuthorized = isAuthorizedApiRequest(request, [bridgeSecret, adminSecret]);
    return { configured: true, authorized: adminSession.valid || apiAuthorized };
}

export async function GET(request: Request) {
    const auth = checkBridgeAuth(request);
    if (!auth.configured) {
        return NextResponse.json({ error: 'Bridge credentials not configured on server' }, { status: 503 });
    }
    if (!auth.authorized) {
        return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });
    }
    if (!process.env.POSTGRES_URL) {
        return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
    }

    try {
        const result = await sql`
            SELECT id, name, email, phone, bike_model, message, status, source, created_at
            FROM leads
            WHERE status = 'pending'
            ORDER BY created_at ASC
            LIMIT 50;
        `;

        return NextResponse.json({
            success: true,
            count: result.rowCount,
            leads: result.rows,
        });
    } catch (error) {
        console.error('[api/leads GET] Failed:', error);
        return NextResponse.json({ error: 'Failed to load leads' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    const auth = checkBridgeAuth(request);
    if (!auth.configured) {
        return NextResponse.json({ error: 'Bridge credentials not configured on server' }, { status: 503 });
    }
    if (!auth.authorized) {
        return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });
    }
    if (!process.env.POSTGRES_URL) {
        return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
    }

    try {
        const body = await request.json();
        const leadIds = body?.leadIds;

        if (!Array.isArray(leadIds) || leadIds.length === 0 || leadIds.length > 50) {
            return NextResponse.json({ error: 'leadIds must be an array of 1 to 50 integers' }, { status: 400 });
        }

        const sanitizedIds = leadIds.filter((id): id is number => Number.isInteger(id) && id > 0);
        if (sanitizedIds.length !== leadIds.length) {
            return NextResponse.json({ error: 'Invalid lead ID format' }, { status: 400 });
        }

        for (const id of sanitizedIds) {
            await sql`UPDATE leads SET status = 'synced' WHERE id = ${id}`;
        }

        return NextResponse.json({ success: true, message: `Marked ${sanitizedIds.length} leads as synced` });
    } catch (error) {
        console.error('[api/leads PATCH] Failed:', error);
        return NextResponse.json({ error: 'Failed to update leads' }, { status: 500 });
    }
}
