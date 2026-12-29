import { NextResponse } from 'next/server';
import {
    createPartsOrder,
    OrderStatus,
    ORDER_STATUS_LABELS,
    toPublicTrackingView,
    updatePartsOrderShipment,
} from '@/lib/parts-orders';
import { checkRateLimit, getCallerIdentifier } from '@/lib/security/rate-limit';
import { getVerifiedAdminSession, isAuthorizedApiRequest } from '@/lib/security/auth';

export async function POST(request: Request) {
    const caller = getCallerIdentifier();
    const limit = checkRateLimit('parts-order-create', caller, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
        return NextResponse.json(
            { ok: false, error: 'Too many order submissions. Please wait a few minutes.' },
            { status: 429 }
        );
    }

    try {
        const body = await request.json();
        const order = await createPartsOrder({
            customerName: body.customerName,
            customerPhone: body.customerPhone,
            bikeModel: body.bikeModel,
            fulfillment: body.fulfillment,
            ahmedabadArea: body.ahmedabadArea,
            deliveryAddress: body.deliveryAddress,
            items: body.items,
        });

        return NextResponse.json(
            {
                ok: true,
                order: toPublicTrackingView(order),
            },
            { status: 201 }
        );
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to create order.';
        return NextResponse.json({ ok: false, error: message }, { status: 400 });
    }
}

export async function PATCH(request: Request) {
    const session = await getVerifiedAdminSession();
    const tokenOk = isAuthorizedApiRequest(request, [
        process.env.ADMIN_SECRET,
        process.env.LEADS_BRIDGE_SECRET,
        process.env.CRON_SECRET,
    ]);

    if (!session.valid && !tokenOk) {
        return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const orderId = String(body.orderId || '').trim();
        const status = body.status as OrderStatus;
        if (!orderId || !ORDER_STATUS_LABELS[status]) {
            return NextResponse.json({ ok: false, error: 'Valid orderId and status are required.' }, { status: 400 });
        }

        const updated = await updatePartsOrderShipment({
            orderId,
            status,
            note: body.note,
            courierPartner: body.courierPartner,
            awbNumber: body.awbNumber,
            paymentStatus: body.paymentStatus,
        });

        if (!updated) {
            return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
        }

        return NextResponse.json({ ok: true, order: toPublicTrackingView(updated) });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update shipment.';
        return NextResponse.json({ ok: false, error: message }, { status: 400 });
    }
}
