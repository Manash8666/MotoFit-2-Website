import { NextResponse } from 'next/server';
import { seedNeuralKnowledge } from '@/actions/mansi-neural-seeder';
import { getVerifiedAdminSession, isAuthorizedApiRequest } from '@/lib/security/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const adminSession = getVerifiedAdminSession();
    const apiAuthorized = isAuthorizedApiRequest(request, [
        process.env.ADMIN_SECRET,
        process.env.CRON_SECRET,
    ]);

    if (!adminSession.valid && !apiAuthorized) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const result = await seedNeuralKnowledge();
        return NextResponse.json({
            message: 'Neural Seeding Complete',
            ...result,
        });
    } catch (error) {
        console.error('[mansi/seed] Error:', error);
        return NextResponse.json({ error: 'Neural seeding failed' }, { status: 500 });
    }
}
