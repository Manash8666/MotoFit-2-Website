import { NextResponse } from 'next/server';
import { extractNeuralDataset } from '@/lib/mansi/neural-extractor';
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
        const { searchParams } = new URL(request.url);
        const rawFormat = searchParams.get('format');
        const format: 'sharegpt' | 'alpaca' = rawFormat === 'alpaca' ? 'alpaca' : 'sharegpt';

        const dataset = await extractNeuralDataset(format);

        return NextResponse.json(
            {
                count: dataset.length,
                format,
                timestamp: new Date().toISOString(),
                data: dataset,
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Disposition': `attachment; filename="mansi_training_data_${format}.json"`,
                    'Cache-Control': 'no-store',
                },
            }
        );
    } catch (error) {
        console.error('[mansi/export] Export error:', error);
        return NextResponse.json({ error: 'Failed to export dataset' }, { status: 500 });
    }
}
