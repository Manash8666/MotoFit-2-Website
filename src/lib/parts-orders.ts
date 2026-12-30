import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { sql } from '@vercel/postgres';
import { PARTS_CATALOG } from '@/lib/parts-catalog';
import { sanitizePlainText } from '@/lib/security/sanitize';

export type FulfillmentMethod = 'pickup' | 'courier';
export type PaymentMode = 'postpaid' | 'prepaid';
export type OrderStatus =
    | 'order_placed'
    | 'procurement'
    | 'ready_for_pickup'
    | 'dispatched_ahmedabad'
    | 'delivered';

export interface ShipmentTimelineEvent {
    status: OrderStatus;
    title: string;
    note: string;
    timestamp: string;
}

export interface StoredOrderItem {
    id: number;
    sku: string;
    name: string;
    qty: number;
    mrp: number;
    unitPrice: number;
    lineTotal: number;
}

export interface PartsOrderRecord {
    orderId: string;
    customerName: string;
    customerPhone: string;
    bikeModel: string;
    fulfillment: FulfillmentMethod;
    paymentMode: PaymentMode;
    paymentStatus: 'pending' | 'paid' | 'pay_at_shop';
    ahmedabadArea: string;
    deliveryAddress: string;
    items: StoredOrderItem[];
    mrpTotal: number;
    discountTotal: number;
    netTotal: number;
    quoteOnlyCount: number;
    etaWindow: string;
    status: OrderStatus;
    courierPartner: string;
    awbNumber: string;
    timeline: ShipmentTimelineEvent[];
    createdAt: string;
    updatedAt: string;
}

export interface PublicOrderTrackingView {
    orderId: string;
    maskedCustomer: string;
    maskedPhone: string;
    bikeModel: string;
    fulfillment: FulfillmentMethod;
    paymentMode: PaymentMode;
    paymentStatus: 'pending' | 'paid' | 'pay_at_shop';
    ahmedabadArea: string;
    etaWindow: string;
    status: OrderStatus;
    statusLabel: string;
    courierPartner: string;
    awbNumber: string;
    items: StoredOrderItem[];
    mrpTotal: number;
    discountTotal: number;
    netTotal: number;
    quoteOnlyCount: number;
    timeline: ShipmentTimelineEvent[];
    createdAt: string;
    updatedAt: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    order_placed: 'Order Logged (Awaiting Processing)',
    procurement: 'Parts Sourcing & QC (10–15 Days Window)',
    ready_for_pickup: 'Ready for In-Person Collection at Kirtan Complex Shop',
    dispatched_ahmedabad: 'Dispatched via Ahmedabad Courier',
    delivered: 'Collected / Delivered in Ahmedabad',
};

const PARTS_BY_ID = new Map(PARTS_CATALOG.map((p) => [p.id, p]));
const FALLBACK_DIR = path.join('/tmp', 'motofit-parts-orders');
const MEMORY_STORE =
    (globalThis as unknown as { __motofitPartsOrders?: Map<string, PartsOrderRecord> })
        .__motofitPartsOrders || new Map<string, PartsOrderRecord>();
(globalThis as unknown as { __motofitPartsOrders?: Map<string, PartsOrderRecord> }).__motofitPartsOrders =
    MEMORY_STORE;

function hasPostgres(): boolean {
    return Boolean(process.env.POSTGRES_URL);
}

async function ensureOrdersTable(): Promise<void> {
    if (!hasPostgres()) return;
    await sql`
        CREATE TABLE IF NOT EXISTS parts_orders (
            order_id VARCHAR(40) PRIMARY KEY,
            customer_name VARCHAR(120) NOT NULL,
            customer_phone VARCHAR(30) NOT NULL,
            bike_model VARCHAR(120),
            fulfillment VARCHAR(24) NOT NULL,
            payment_mode VARCHAR(24) NOT NULL,
            payment_status VARCHAR(24) NOT NULL,
            ahmedabad_area VARCHAR(120) NOT NULL,
            delivery_address TEXT,
            items_json TEXT NOT NULL,
            mrp_total NUMERIC NOT NULL DEFAULT 0,
            discount_total NUMERIC NOT NULL DEFAULT 0,
            net_total NUMERIC NOT NULL DEFAULT 0,
            quote_only_count INTEGER NOT NULL DEFAULT 0,
            eta_window VARCHAR(80) NOT NULL,
            status VARCHAR(36) NOT NULL,
            courier_partner VARCHAR(120) DEFAULT '',
            awb_number VARCHAR(120) DEFAULT '',
            timeline_json TEXT NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
    `;
}

function writeFallbackOrder(order: PartsOrderRecord): void {
    MEMORY_STORE.set(order.orderId, order);
    try {
        if (!fs.existsSync(FALLBACK_DIR)) fs.mkdirSync(FALLBACK_DIR, { recursive: true });
        fs.writeFileSync(path.join(FALLBACK_DIR, `${order.orderId}.json`), JSON.stringify(order));
    } catch {
        // Memory store remains active
    }
}

function readFallbackOrder(orderId: string): PartsOrderRecord | null {
    const inMem = MEMORY_STORE.get(orderId);
    if (inMem) return inMem;
    try {
        const filePath = path.join(FALLBACK_DIR, `${orderId}.json`);
        if (fs.existsSync(filePath)) {
            const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as PartsOrderRecord;
            MEMORY_STORE.set(orderId, parsed);
            return parsed;
        }
    } catch {
        // Ignore read failures
    }
    return null;
}

function maskPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 4) return '••••';
    return `+91 ••••••${digits.slice(-4)}`;
}

function maskName(name: string): string {
    const cleaned = name.trim();
    if (cleaned.length <= 2) return cleaned;
    return `${cleaned.slice(0, 2)}${'•'.repeat(Math.min(6, cleaned.length - 2))}`;
}

export function toPublicTrackingView(order: PartsOrderRecord): PublicOrderTrackingView {
    return {
        orderId: order.orderId,
        maskedCustomer: maskName(order.customerName),
        maskedPhone: maskPhone(order.customerPhone),
        bikeModel: order.bikeModel,
        fulfillment: order.fulfillment,
        paymentMode: order.paymentMode,
        paymentStatus: order.paymentStatus,
        ahmedabadArea: order.ahmedabadArea,
        etaWindow: order.etaWindow,
        status: order.status,
        statusLabel: ORDER_STATUS_LABELS[order.status],
        courierPartner: order.courierPartner,
        awbNumber: order.awbNumber,
        items: order.items,
        mrpTotal: order.mrpTotal,
        discountTotal: order.discountTotal,
        netTotal: order.netTotal,
        quoteOnlyCount: order.quoteOnlyCount,
        timeline: order.timeline,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
    };
}

export interface CreateOrderInput {
    customerName: string;
    customerPhone: string;
    bikeModel?: string;
    fulfillment: FulfillmentMethod;
    ahmedabadArea?: string;
    deliveryAddress?: string;
    items: Array<{ id: number; qty: number }>;
}

export async function createPartsOrder(input: CreateOrderInput): Promise<PartsOrderRecord> {
    const cleanName = sanitizePlainText(input.customerName, 100);
    const cleanPhone = sanitizePlainText(input.customerPhone, 24).replace(/[^\d+\-\s]/g, '');
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (cleanName.length < 2 || digitsOnly.length < 10) {
        throw new Error('Please provide your name and a valid 10-digit phone number.');
    }

    const fulfillment: FulfillmentMethod = input.fulfillment === 'courier' ? 'courier' : 'pickup';
    const paymentMode: PaymentMode = fulfillment === 'courier' ? 'prepaid' : 'postpaid';
    const paymentStatus: PartsOrderRecord['paymentStatus'] =
        fulfillment === 'courier' ? 'pending' : 'pay_at_shop';

    const ahmedabadArea =
        fulfillment === 'pickup'
            ? 'Kirtan Complex Shop No 9, Chandkheda, Ahmedabad'
            : sanitizePlainText(input.ahmedabadArea || 'Ahmedabad', 100) || 'Ahmedabad';

    const deliveryAddress =
        fulfillment === 'pickup'
            ? 'In-Person Collection: Shop No 9, Kirtan Complex, Nigam Nagar, New CG Road, Chandkheda, Ahmedabad 382424'
            : sanitizePlainText(input.deliveryAddress || '', 260);

    if (fulfillment === 'courier' && deliveryAddress.length < 6) {
        throw new Error('Please provide your Ahmedabad delivery address for Pre-Paid courier orders.');
    }

    if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
        throw new Error('Cart must contain between 1 and 50 line items.');
    }

    const normalizedItems: StoredOrderItem[] = [];
    let mrpTotal = 0;
    let netTotal = 0;
    let quoteOnlyCount = 0;

    for (const reqItem of input.items) {
        const part = PARTS_BY_ID.get(Number(reqItem.id));
        if (!part) throw new Error(`Invalid catalog item id: ${reqItem.id}`);
        const qty = Math.max(1, Math.min(20, Math.round(Number(reqItem.qty) || 1)));
        const mrp = part.mrp > 0 ? part.mrp : part.price;
        const unitPrice = part.price > 0 ? part.price : 0;
        if (unitPrice <= 0) {
            quoteOnlyCount += qty;
        } else {
            mrpTotal += mrp * qty;
            netTotal += unitPrice * qty;
        }
        normalizedItems.push({
            id: part.id,
            sku: part.sku || `MF2-${part.id}`,
            name: part.name,
            qty,
            mrp,
            unitPrice,
            lineTotal: unitPrice * qty,
        });
    }

    const discountTotal = Math.max(0, mrpTotal - netTotal);
    const now = new Date();
    const yymmdd = now.toISOString().slice(2, 10).replace(/-/g, '');
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orderId = `MF2-${yymmdd}-${suffix}`;
    const isoNow = now.toISOString();

    const freeShipping = fulfillment === 'pickup' || netTotal > 3999;
    const shippingTag =
        fulfillment === 'pickup'
            ? 'Free In-Person Collection at Kirtan Complex Shop'
            : freeShipping
              ? 'FREE Ahmedabad Shipping (Cart > ₹3,999)'
              : 'Standard Ahmedabad Courier Charges Apply (Free above ₹3,999)';

    const initialNote =
        fulfillment === 'courier'
            ? `Pre-Paid Courier anywhere in Ahmedabad · ${shippingTag} · Minimum 10–15 Days waiting period applies before dispatch.`
            : 'PostPaid In-Person Collection at MotoFit 2 Kirtan Complex Shop · Minimum 10–15 Days waiting period.';

    const order: PartsOrderRecord = {
        orderId,
        customerName: cleanName,
        customerPhone: cleanPhone,
        bikeModel: sanitizePlainText(input.bikeModel || 'Not specified', 80) || 'Not specified',
        fulfillment,
        paymentMode,
        paymentStatus,
        ahmedabadArea,
        deliveryAddress,
        items: normalizedItems,
        mrpTotal,
        discountTotal,
        netTotal,
        quoteOnlyCount,
        etaWindow: '10–15 Days Minimum Waiting Period',
        status: 'order_placed',
        courierPartner:
            fulfillment === 'courier'
                ? freeShipping
                    ? 'Ahmedabad Local Courier (Free > ₹3,999)'
                    : 'Ahmedabad Local Courier (Standard Fee)'
                : 'Shop Counter Pickup',
        awbNumber: '',
        timeline: [
            {
                status: 'order_placed',
                title: ORDER_STATUS_LABELS.order_placed,
                note: initialNote,
                timestamp: isoNow,
            },
        ],
        createdAt: isoNow,
        updatedAt: isoNow,
    };

    if (hasPostgres()) {
        await ensureOrdersTable();
        await sql`
            INSERT INTO parts_orders (
                order_id, customer_name, customer_phone, bike_model, fulfillment,
                payment_mode, payment_status, ahmedabad_area, delivery_address,
                items_json, mrp_total, discount_total, net_total, quote_only_count,
                eta_window, status, courier_partner, awb_number, timeline_json
            ) VALUES (
                ${order.orderId}, ${order.customerName}, ${order.customerPhone}, ${order.bikeModel},
                ${order.fulfillment}, ${order.paymentMode}, ${order.paymentStatus},
                ${order.ahmedabadArea}, ${order.deliveryAddress}, ${JSON.stringify(order.items)},
                ${order.mrpTotal}, ${order.discountTotal}, ${order.netTotal}, ${order.quoteOnlyCount},
                ${order.etaWindow}, ${order.status}, ${order.courierPartner}, ${order.awbNumber},
                ${JSON.stringify(order.timeline)}
            )
        `;
    } else {
        writeFallbackOrder(order);
    }

    return order;
}

export async function getPartsOrderById(orderId: string): Promise<PartsOrderRecord | null> {
    const cleanId = orderId.trim().toUpperCase();
    if (!/^MF2-[A-Z0-9-]+$/.test(cleanId)) return null;

    if (hasPostgres()) {
        await ensureOrdersTable();
        const result = await sql`SELECT * FROM parts_orders WHERE order_id = ${cleanId} LIMIT 1`;
        const row = result.rows[0];
        if (!row) return null;
        return {
            orderId: row.order_id,
            customerName: row.customer_name,
            customerPhone: row.customer_phone,
            bikeModel: row.bike_model || 'Not specified',
            fulfillment: row.fulfillment,
            paymentMode: row.payment_mode,
            paymentStatus: row.payment_status,
            ahmedabadArea: row.ahmedabad_area,
            deliveryAddress: row.delivery_address || '',
            items: JSON.parse(row.items_json),
            mrpTotal: Number(row.mrp_total),
            discountTotal: Number(row.discount_total),
            netTotal: Number(row.net_total),
            quoteOnlyCount: Number(row.quote_only_count),
            etaWindow: row.eta_window,
            status: row.status,
            courierPartner: row.courier_partner || '',
            awbNumber: row.awb_number || '',
            timeline: JSON.parse(row.timeline_json),
            createdAt: new Date(row.created_at).toISOString(),
            updatedAt: new Date(row.updated_at).toISOString(),
        };
    }

    return readFallbackOrder(cleanId);
}

export async function updatePartsOrderShipment(params: {
    orderId: string;
    status: OrderStatus;
    note?: string;
    courierPartner?: string;
    awbNumber?: string;
    paymentStatus?: PartsOrderRecord['paymentStatus'];
}): Promise<PartsOrderRecord | null> {
    const existing = await getPartsOrderById(params.orderId);
    if (!existing) return null;

    const nowIso = new Date().toISOString();
    const nextCourier = sanitizePlainText(params.courierPartner ?? existing.courierPartner, 100);
    const nextAwb = sanitizePlainText(params.awbNumber ?? existing.awbNumber, 80);
    const nextPayStatus = params.paymentStatus ?? existing.paymentStatus;
    const nextNote = sanitizePlainText(
        params.note || `Updated to ${ORDER_STATUS_LABELS[params.status]}`,
        240
    );

    const nextTimeline: ShipmentTimelineEvent[] = [
        ...existing.timeline,
        {
            status: params.status,
            title: ORDER_STATUS_LABELS[params.status],
            note: nextNote,
            timestamp: nowIso,
        },
    ];

    const updated: PartsOrderRecord = {
        ...existing,
        status: params.status,
        courierPartner: nextCourier,
        awbNumber: nextAwb,
        paymentStatus: nextPayStatus,
        timeline: nextTimeline,
        updatedAt: nowIso,
    };

    if (hasPostgres()) {
        await sql`
            UPDATE parts_orders
            SET status = ${updated.status},
                courier_partner = ${updated.courierPartner},
                awb_number = ${updated.awbNumber},
                payment_status = ${updated.paymentStatus},
                timeline_json = ${JSON.stringify(updated.timeline)},
                updated_at = CURRENT_TIMESTAMP
            WHERE order_id = ${updated.orderId}
        `;
    } else {
        writeFallbackOrder(updated);
    }

    return updated;
}
