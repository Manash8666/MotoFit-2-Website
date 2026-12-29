'use client';

import React, { useEffect, useState } from 'react';
import {
    X,
    PackageSearch,
    Truck,
    Store,
    Clock,
    CheckCircle2,
    Search,
    MessageCircle,
} from 'lucide-react';
import { formatINR } from '@/lib/parts-catalog';
import type { PublicOrderTrackingView, OrderStatus } from '@/lib/parts-orders';

interface TrackOrderModalProps {
    isOpen: boolean;
    initialOrderId?: string | null;
    recentOrderIds: string[];
    onClose: () => void;
}

const PICKUP_STEPS: { status: OrderStatus; label: string }[] = [
    { status: 'order_placed', label: 'Order Logged' },
    { status: 'procurement', label: '10–15 Days Sourcing & QC' },
    { status: 'ready_for_pickup', label: 'Ready at Kirtan Complex' },
    { status: 'delivered', label: 'Collected (PostPaid)' },
];

const COURIER_STEPS: { status: OrderStatus; label: string }[] = [
    { status: 'order_placed', label: 'Order & Pre-Paid Logged' },
    { status: 'procurement', label: '10–15 Days Sourcing & QC' },
    { status: 'dispatched_ahmedabad', label: 'Dispatched via Ahmedabad Courier' },
    { status: 'delivered', label: 'Delivered in Ahmedabad' },
];

export function TrackOrderModal({
    isOpen,
    initialOrderId,
    recentOrderIds,
    onClose,
}: TrackOrderModalProps) {
    const [queryId, setQueryId] = useState(initialOrderId || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [order, setOrder] = useState<PublicOrderTrackingView | null>(null);

    const fetchTracking = async (idToTrack: string) => {
        const cleaned = idToTrack.trim().toUpperCase();
        if (!cleaned) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/parts-orders/track?orderId=${encodeURIComponent(cleaned)}`);
            const data = await res.json();
            if (!res.ok || !data.ok) {
                setOrder(null);
                setError(data.error || 'Order not found.');
            } else {
                setOrder(data.order as PublicOrderTrackingView);
            }
        } catch {
            setError('Unable to check shipment status right now. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isOpen) return;
        const target = initialOrderId || recentOrderIds[0] || '';
        if (target) {
            setQueryId(target);
            fetchTracking(target);
        }
    }, [isOpen, initialOrderId, recentOrderIds]);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const steps = order?.fulfillment === 'courier' ? COURIER_STEPS : PICKUP_STEPS;
    const activeStepIdx = order
        ? Math.max(
              0,
              steps.findIndex((s) => s.status === order.status)
          )
        : -1;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="track-order-title"
            className="fixed inset-0 z-[95] flex items-center justify-center p-4"
        >
            <button
                type="button"
                aria-label="Close shipment tracker"
                onClick={onClose}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm border-0 cursor-default"
            />

            <div className="relative z-10 w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#0c0d10] border border-[#2a2d36] shadow-2xl">
                <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#0c0d10]/95 backdrop-blur-md border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                        <PackageSearch size={18} className="text-[#00d1ff]" />
                        <div>
                            <h2 id="track-order-title" className="text-sm font-bold text-white uppercase">
                                Track MotoFit 2 Parts Order &amp; Shipment
                            </h2>
                            <p className="text-[11px] font-mono text-gray-400">
                                Ahmedabad Collection &amp; Courier Tracker
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close tracking modal"
                        className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                    {/* Search Form */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            fetchTracking(queryId);
                        }}
                        className="flex flex-col sm:flex-row gap-2.5"
                    >
                        <label htmlFor="track-order-id" className="sr-only">
                            Enter Order Tracking ID
                        </label>
                        <input
                            id="track-order-id"
                            type="text"
                            value={queryId}
                            onChange={(e) => setQueryId(e.target.value.toUpperCase())}
                            placeholder="Enter Order ID (e.g. MF2-261229-A1B2)"
                            className="flex-1 rounded-xl bg-[#12141c] border border-white/15 px-3.5 py-2.5 text-base sm:text-sm font-mono text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                        />
                        <button
                            type="submit"
                            disabled={loading || !queryId.trim()}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#00d1ff] hover:bg-[#33dcff] text-black font-bold text-sm transition-colors disabled:opacity-50"
                        >
                            <Search size={15} />
                            {loading ? 'Checking...' : 'Track Shipment'}
                        </button>
                    </form>

                    {/* Recent local order chips */}
                    {recentOrderIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-gray-400 font-mono">Your recent orders:</span>
                            {recentOrderIds.map((id) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => {
                                        setQueryId(id);
                                        fetchTracking(id);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 font-mono text-[#ff5e1a]"
                                >
                                    {id}
                                </button>
                            ))}
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 text-xs text-red-200">
                            {error}
                        </div>
                    )}

                    {order && (
                        <div className="space-y-5 pt-2 border-t border-white/10">
                            {/* Order Summary Banner */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-1">
                                    <p className="text-[10px] font-mono uppercase text-gray-400">Order ID</p>
                                    <p className="text-sm font-black font-mono text-[#00d1ff]">{order.orderId}</p>
                                    <p className="text-[11px] text-gray-400">
                                        {order.maskedCustomer} · {order.maskedPhone}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-1">
                                    <p className="text-[10px] font-mono uppercase text-gray-400">
                                        Fulfillment &amp; Payment
                                    </p>
                                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                        {order.fulfillment === 'courier' ? (
                                            <Truck size={13} className="text-[#00d1ff]" />
                                        ) : (
                                            <Store size={13} className="text-[#ff5e1a]" />
                                        )}
                                        {order.fulfillment === 'courier'
                                            ? 'Ahmedabad Courier'
                                            : 'Kirtan Complex Shop'}
                                    </p>
                                    <p className="text-[11px] font-mono text-[#22c55e]">
                                        {order.paymentMode === 'prepaid'
                                            ? `Pre-Paid (${order.paymentStatus})`
                                            : 'PostPaid at Shop Collection'}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-1">
                                    <p className="text-[10px] font-mono uppercase text-gray-400">
                                        Waiting Period / ETA
                                    </p>
                                    <p className="text-xs font-bold text-[#ff5e1a] flex items-center gap-1.5">
                                        <Clock size={13} />
                                        {order.etaWindow}
                                    </p>
                                    {order.awbNumber && (
                                        <p className="text-[11px] font-mono text-white">
                                            AWB: {order.awbNumber} ({order.courierPartner})
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Visual Stage Stepper */}
                            <div className="rounded-xl bg-[#11131a] border border-white/10 p-4 space-y-3">
                                <p className="text-xs font-bold text-white uppercase tracking-wide">
                                    Current Status: <span className="text-[#ff5e1a]">{order.statusLabel}</span>
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    {steps.map((step, i) => {
                                        const done = i <= activeStepIdx;
                                        return (
                                            <div
                                                key={step.status}
                                                className={`rounded-lg p-2.5 border text-xs ${
                                                    done
                                                        ? 'bg-[#22c55e]/10 border-[#22c55e]/40 text-white'
                                                        : 'bg-black/40 border-white/10 text-gray-500'
                                                }`}
                                            >
                                                <div className="flex items-center gap-1.5 mb-1 font-mono text-[10px]">
                                                    <CheckCircle2
                                                        size={12}
                                                        className={done ? 'text-[#22c55e]' : 'text-gray-600'}
                                                    />
                                                    Step 0{i + 1}
                                                </div>
                                                <p className="font-semibold leading-tight text-[11px]">
                                                    {step.label}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Shipment Updates Timeline */}
                            <div className="rounded-xl bg-[#11131a] border border-white/10 p-4 space-y-2.5">
                                <p className="text-xs font-semibold text-white">Shipment Log</p>
                                <div className="space-y-2.5">
                                    {order.timeline
                                        .slice()
                                        .reverse()
                                        .map((ev, idx) => (
                                            <div
                                                key={`${ev.timestamp}-${idx}`}
                                                className="border-l-2 border-[#ff5e1a] pl-3 space-y-0.5"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="text-xs font-semibold text-white">
                                                        {ev.title}
                                                    </span>
                                                    <span className="text-[10px] font-mono text-gray-400">
                                                        {new Date(ev.timestamp).toLocaleString('en-IN')}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-400">{ev.note}</p>
                                            </div>
                                        ))}
                                </div>
                            </div>

                            {/* Items & Totals */}
                            <div className="rounded-xl bg-[#11131a] border border-white/10 p-4 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-white">
                                        Items ({order.items.reduce((s, i) => s + i.qty, 0)})
                                    </span>
                                    <span className="font-mono text-gray-400">
                                        Area: {order.ahmedabadArea}
                                    </span>
                                </div>
                                <div className="divide-y divide-white/5 text-xs">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="py-2 flex items-center justify-between gap-3">
                                            <span className="text-gray-300 truncate">
                                                {item.qty}x {item.name}{' '}
                                                <span className="font-mono text-[10px] text-gray-500">
                                                    ({item.sku})
                                                </span>
                                            </span>
                                            <span className="font-mono text-white shrink-0">
                                                {item.lineTotal > 0 ? formatINR(item.lineTotal) : 'Quote'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="text-[#22c55e] font-mono">
                                        10% Uniform Discount Saved: -{formatINR(order.discountTotal)}
                                    </span>
                                    <span className="text-sm font-black text-white tabular-nums">
                                        Total: {order.netTotal > 0 ? formatINR(order.netTotal) : 'Quote'}
                                    </span>
                                </div>
                            </div>

                            <a
                                href={`https://wa.me/917259625881?text=${encodeURIComponent(
                                    `Hi MotoFit 2, checking status for Order ID: ${order.orderId} (${order.fulfillment === 'courier' ? 'Pre-Paid Courier in Ahmedabad' : 'PostPaid Kirtan Complex Collection'})`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#4ade80] font-semibold text-xs transition-colors"
                            >
                                <MessageCircle size={15} />
                                Ask Workshop Team About Order {order.orderId}
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
