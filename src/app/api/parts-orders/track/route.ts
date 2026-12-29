import { NextResponse } from 'next/server';
import { getPartsOrderById, toPublicTrackingView } from '@/lib/parts-orders';
import { checkRateLimit, getCallerIdentifier } from '@/lib/security/rate-limit';

export async function GET(request: Request) {
    const caller = getCallerIdentifier();
    const limit = checkRateLimit('parts-order-track', caller, 30, 5 * 60 * 1000);
    if (!limit.allowed) {
        return NextResponse.json(
            { ok: false, error: 'Too many tracking lookups. Please try again shortly.' },
            { status: 429 }
        );
    }

    const { searchParams } = new URL(request.url);
    const orderId = (searchParams.get('orderId') || '').trim().toUpperCase();

    if (!/^MF2-[A-Z0-9-]+$/.test(orderId)) {
        return NextResponse.json(
            { ok: false, error: 'Enter a valid MotoFit 2 Order ID (e.g. MF2-261229-XXXX).' },
            { status: 400 }
        );
    }

    try {
        const order = await getPartsOrderById(orderId);
        if (!order) {
            return NextResponse.json(
                { ok: false, error: `No shipment record found for Order ID ${orderId}.` },
                { status: 404 }
            );
        }

        return NextResponse.json({
            ok: true,
            order: toPublicTrackingView(order),
        });
    } catch {
        return NextResponse.json(
            { ok: false, error: 'Unable to fetch shipment status right now.' },
            { status: 500 }
        );
    }
}
