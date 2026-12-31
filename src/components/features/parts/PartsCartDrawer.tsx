'use client';

import React, { useEffect, useState } from 'react';
import {
    X,
    Trash2,
    Plus,
    Minus,
    ShoppingBag,
    MessageCircle,
    Store,
    Truck,
    Tag,
    Clock,
    PackageSearch,
    CheckCircle2,
    Heart,
    Copy,
    Check,
} from 'lucide-react';
import {
    PartCatalogItem,
    formatINR,
    AHMEDABAD_PARTS_AREAS,
    FREE_SHIPPING_THRESHOLD,
} from '@/lib/parts-catalog';
import type { PublicOrderTrackingView } from '@/lib/parts-orders';
import { PartVisualMedia } from './PartVisualMedia';

export interface CartItem {
    part: PartCatalogItem;
    qty: number;
}

interface PartsCartDrawerProps {
    isOpen: boolean;
    items: CartItem[];
    wishlistItems?: PartCatalogItem[];
    onClose: () => void;
    onUpdateQty: (id: number, qty: number) => void;
    onRemove: (id: number) => void;
    onClearCart: () => void;
    onOrderCreated: (order: PublicOrderTrackingView) => void;
    onOpenTracker: (orderId: string) => void;
    onSaveForLater?: (part: PartCatalogItem) => void;
    onMoveWishlistToBag?: (part: PartCatalogItem) => void;
}

export function PartsCartDrawer({
    isOpen,
    items,
    wishlistItems = [],
    onClose,
    onUpdateQty,
    onRemove,
    onClearCart,
    onOrderCreated,
    onOpenTracker,
    onSaveForLater,
    onMoveWishlistToBag,
}: PartsCartDrawerProps) {
    const [fulfillment, setFulfillment] = useState<'pickup' | 'courier'>('pickup');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [bikeModel, setBikeModel] = useState('');
    const [ahmedabadArea, setAhmedabadArea] = useState('Chandkheda');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [confirmedOrder, setConfirmedOrder] = useState<PublicOrderTrackingView | null>(null);
    const [copiedOrderId, setCopiedOrderId] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
    const mrpTotal = items.reduce(
        (sum, item) => sum + (item.part.mrp > 0 ? item.part.mrp * item.qty : 0),
        0
    );
    const netSubtotal = items.reduce(
        (sum, item) => sum + (item.part.price > 0 ? item.part.price * item.qty : 0),
        0
    );
    const discountSaved = Math.max(0, mrpTotal - netSubtotal);
    const qualifiesFreeShipping = netSubtotal > FREE_SHIPPING_THRESHOLD;
    const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD + 1 - netSubtotal);
    const shippingProgressPct = Math.min(100, Math.round((netSubtotal / (FREE_SHIPPING_THRESHOLD + 1)) * 100));
    const cartIdSet = new Set(items.map((i) => i.part.id));
    const savedNotInBag = wishlistItems.filter((w) => !cartIdSet.has(w.id)).slice(0, 4);
    const quoteOnlyCount = items
        .filter((item) => item.part.price <= 0)
        .reduce((s, i) => s + i.qty, 0);

    const handlePlaceOrder = async () => {
        setSubmitError(null);
        if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10) {
            setSubmitError('Please enter your name and valid 10-digit phone number.');
            return;
        }
        if (fulfillment === 'courier' && deliveryAddress.trim().length < 6) {
            setSubmitError('Please enter your full Ahmedabad street/house address for courier delivery.');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/parts-orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customerName: customerName.trim(),
                    customerPhone: customerPhone.trim(),
                    bikeModel: bikeModel.trim(),
                    fulfillment,
                    ahmedabadArea,
                    deliveryAddress: deliveryAddress.trim(),
                    items: items.map((i) => ({ id: i.part.id, qty: i.qty })),
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.ok) {
                setSubmitError(data.error || 'Could not place order.');
                return;
            }
            const created = data.order as PublicOrderTrackingView;
            setConfirmedOrder(created);
            onOrderCreated(created);
            onClearCart();
        } catch {
            setSubmitError('Network error creating order. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const whatsappConfirmHref = confirmedOrder
        ? `https://wa.me/917259625881?text=${encodeURIComponent(
              [
                  `MotoFit 2 Ahmedabad Order Confirmation`,
                  `Order Tracking ID: ${confirmedOrder.orderId}`,
                  `Collection / Delivery: ${
                      confirmedOrder.fulfillment === 'courier'
                          ? `Courier in Ahmedabad (${confirmedOrder.ahmedabadArea}) — PRE-PAID`
                          : 'In-Person Collection at MotoFit 2 Kirtan Complex Shop — POSTPAID'
                  }`,
                  `Minimum Waiting Period: 10–15 Days on Order`,
                  `Net Total (after Uniform 10% Discount): ${
                      confirmedOrder.netTotal > 0 ? formatINR(confirmedOrder.netTotal) : 'Quote'
                  }`,
                  confirmedOrder.fulfillment === 'courier'
                      ? 'Please share UPI / Pre-Paid payment link to dispatch my Ahmedabad courier.'
                      : 'Please confirm my 10–15 days collection schedule at Kirtan Complex Shop No 9.',
              ].join('\n')
          )}`
        : '#';

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Parts order bag"
            className="fixed inset-0 z-[95] flex justify-end"
        >
            <button
                type="button"
                aria-label="Close order bag"
                onClick={onClose}
                className="fixed inset-0 bg-black/75 backdrop-blur-sm border-0 cursor-default"
            />
            <div className="relative z-10 w-full max-w-md h-full bg-[#0a0b0e] border-l border-white/15 flex flex-col shadow-2xl">
                {/* Header */}
                <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#0f1116]">
                    <div className="flex items-center gap-2.5">
                        <ShoppingBag size={18} className="text-[#ff5e1a]" />
                        <div>
                            <h2 className="text-sm font-bold text-white uppercase tracking-wide">
                                Order Bag ({totalCount})
                            </h2>
                            <p className="text-[11px] font-mono text-gray-400">
                                Ahmedabad Only · Min. 10–15 Days Wait
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        {items.length > 0 && (
                            <button
                                type="button"
                                onClick={onClearCart}
                                className="px-2.5 py-1.5 rounded-lg text-xs text-gray-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                            >
                                Clear
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close order bag"
                            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {confirmedOrder ? (
                        <div className="rounded-2xl bg-[#10161d] border border-[#22c55e]/40 p-5 space-y-4">
                            <div className="flex items-center gap-2 text-[#22c55e]">
                                <CheckCircle2 size={20} />
                                <span className="text-sm font-bold uppercase">Order Logged Successfully</span>
                            </div>
                            <div className="rounded-xl bg-black/60 border border-white/10 p-3.5 flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-[11px] font-mono text-gray-400">Tracking ID</p>
                                    <p className="text-lg font-black font-mono text-[#00d1ff]">
                                        {confirmedOrder.orderId}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        navigator.clipboard?.writeText(confirmedOrder.orderId).catch(() => {});
                                        setCopiedOrderId(true);
                                        setTimeout(() => setCopiedOrderId(false), 1800);
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-gray-200"
                                >
                                    {copiedOrderId ? <Check size={13} className="text-[#22c55e]" /> : <Copy size={13} />}
                                    {copiedOrderId ? 'Copied' : 'Copy'}
                                </button>
                            </div>
                            <div className="space-y-1.5 text-xs text-gray-300">
                                <p>
                                    <strong className="text-white">Mode:</strong>{' '}
                                    {confirmedOrder.fulfillment === 'courier'
                                        ? `Ahmedabad Courier (${confirmedOrder.ahmedabadArea})`
                                        : 'In-Person Collection (Kirtan Complex Shop No 9)'}
                                    {fulfillment === 'courier' ? (
                                        <span className="text-[#00d1ff]">
                                            {confirmedOrder.netTotal > FREE_SHIPPING_THRESHOLD
                                                ? ' · FREE Shipping (Order > ₹3,999)'
                                                : ' · Standard Ahmedabad Courier Charges Apply'}
                                        </span>
                                    ) : (
                                        <span className="text-[#22c55e]"> · Free Shop Collection</span>
                                    )}
                                </p>
                                <p>
                                    <strong className="text-white">Payment:</strong>{' '}
                                    {confirmedOrder.paymentMode === 'prepaid'
                                        ? 'Pre-Paid Required Before Dispatch'
                                        : 'PostPaid (Pay on Shop Collection)'}
                                </p>
                                <p>
                                    <strong className="text-white">Minimum Waiting Period:</strong>{' '}
                                    {confirmedOrder.etaWindow}
                                </p>
                            </div>
                            <div className="grid grid-cols-1 gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const id = confirmedOrder.orderId;
                                        setConfirmedOrder(null);
                                        onClose();
                                        onOpenTracker(id);
                                    }}
                                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#00d1ff] text-black font-bold text-xs"
                                >
                                    <PackageSearch size={15} />
                                    Track Shipment Status
                                </button>
                                <a
                                    href={whatsappConfirmHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#25D366]/15 border border-[#25D366]/40 text-[#4ade80] font-semibold text-xs"
                                >
                                    <MessageCircle size={15} />
                                    {confirmedOrder.paymentMode === 'prepaid'
                                        ? 'Get Pre-Paid UPI Link on WhatsApp'
                                        : 'Confirm Order ID on WhatsApp'}
                                </a>
                            </div>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="py-16 text-center space-y-3">
                            <ShoppingBag size={36} className="mx-auto text-gray-600" />
                            <p className="text-sm font-semibold text-white">Your parts bag is empty</p>
                            <p className="text-xs text-gray-400 max-w-xs mx-auto">
                                Add MotoFit 2 parts to choose Kirtan Complex In-Person Collection (PostPaid) or Ahmedabad Courier (Pre-Paid) with a 10–15 days waiting period.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Free Shipping Progress Meter */}
                            {netSubtotal > 0 && (
                                <div className="rounded-xl bg-[#10131a] border border-white/10 p-3.5 space-y-2">
                                    <div className="flex items-center justify-between text-[11px] font-mono">
                                        <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                                            <Truck size={13} className={qualifiesFreeShipping ? 'text-[#22c55e]' : 'text-[#00d1ff]'} />
                                            {qualifiesFreeShipping
                                                ? 'FREE Ahmedabad Shipping Unlocked (> ₹3,999)'
                                                : `Add ${formatINR(remainingForFreeShipping)} for FREE Ahmedabad Shipping`}
                                        </span>
                                        <span className="text-gray-400 tabular-nums">{shippingProgressPct}%</span>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-300 ${
                                                qualifiesFreeShipping ? 'bg-[#22c55e]' : 'bg-[#ff5e1a]'
                                            }`}
                                            style={{ width: `${shippingProgressPct}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Waiting Period Notice */}
                            <div className="rounded-xl bg-[#ff5e1a]/10 border border-[#ff5e1a]/30 px-3.5 py-2.5 text-xs text-gray-200 flex items-start gap-2">
                                <Clock size={14} className="text-[#ff5e1a] shrink-0 mt-0.5" />
                                <span>
                                    <strong className="text-white">Minimum Waiting Period: 10–15 Days</strong> on all parts orders. Uniform <strong className="text-[#22c55e]">10% discount</strong> already applied.
                                </span>
                            </div>

                            {/* Items List */}
                            <div className="space-y-3">
                                {items.map(({ part, qty }) => (
                                    <div
                                        key={part.id}
                                        className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-2.5"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-2.5 min-w-0">
                                                <div className="relative w-12 h-9 rounded-lg overflow-hidden border border-white/10 bg-[#0c0d10] shrink-0">
                                                    <PartVisualMedia part={part} sizes="48px" compact />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-mono text-[#00d1ff] uppercase truncate">
                                                        {part.brand || 'MotoFit 2'} · {part.sku || `MF2-${part.id}`}
                                                    </p>
                                                    <h3 className="text-xs font-semibold text-white leading-snug mt-0.5 line-clamp-2">
                                                        {part.name}
                                                    </h3>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                {onSaveForLater && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onSaveForLater(part)}
                                                        aria-label={`Save ${part.name} to wishlist`}
                                                        title="Save to Wishlist"
                                                        className="p-1.5 rounded text-gray-500 hover:text-rose-400 transition-colors"
                                                    >
                                                        <Heart size={14} />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => onRemove(part.id)}
                                                    aria-label={`Remove ${part.name}`}
                                                    className="p-1.5 rounded text-gray-500 hover:text-red-400 transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-1">
                                            <div className="inline-flex items-center gap-1 rounded-lg bg-black/70 border border-white/10 p-0.5">
                                                <button
                                                    type="button"
                                                    onClick={() => onUpdateQty(part.id, qty - 1)}
                                                    aria-label={`Decrease quantity for ${part.name}`}
                                                    className="w-7 h-7 rounded flex items-center justify-center text-gray-300 hover:bg-white/10"
                                                >
                                                    <Minus size={13} />
                                                </button>
                                                <span className="w-7 text-center text-xs font-mono font-bold text-white tabular-nums">
                                                    {qty}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => onUpdateQty(part.id, qty + 1)}
                                                    aria-label={`Increase quantity for ${part.name}`}
                                                    className="w-7 h-7 rounded flex items-center justify-center text-gray-300 hover:bg-white/10"
                                                >
                                                    <Plus size={13} />
                                                </button>
                                            </div>
                                            <div className="text-right">
                                                {part.mrp > part.price && part.price > 0 && (
                                                    <span className="text-[10px] font-mono text-gray-500 line-through mr-1.5 tabular-nums">
                                                        {formatINR(part.mrp * qty)}
                                                    </span>
                                                )}
                                                <span className="text-sm font-bold text-[#ff5e1a] tabular-nums">
                                                    {part.price > 0 ? formatINR(part.price * qty) : 'Quote'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Fulfillment & Payment Rules */}
                            <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-2.5">
                                <p className="text-xs font-semibold text-white">
                                    Collection / Ahmedabad Courier Option
                                </p>
                                <div className="grid grid-cols-1 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setFulfillment('pickup')}
                                        className={`flex items-start gap-2.5 p-3 rounded-xl text-left border transition-colors ${
                                            fulfillment === 'pickup'
                                                ? 'bg-[#ff5e1a]/15 border-[#ff5e1a] text-white'
                                                : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <Store size={16} className="text-[#ff5e1a] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold">
                                                In-Person Collection — Kirtan Complex Shop
                                            </p>
                                            <p className="text-[11px] font-mono text-[#22c55e] mt-0.5">
                                                PostPaid (Pay on Collection) · Shop No 9, Chandkheda
                                            </p>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setFulfillment('courier')}
                                        className={`flex items-start gap-2.5 p-3 rounded-xl text-left border transition-colors ${
                                            fulfillment === 'courier'
                                                ? 'bg-[#00d1ff]/15 border-[#00d1ff] text-white'
                                                : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <Truck size={16} className="text-[#00d1ff] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold">Courier Anywhere in Ahmedabad</p>
                                            <p className="text-[11px] font-mono text-[#00d1ff] mt-0.5">
                                                Pre-Paid Mandatory · FREE Shipping Above ₹{FREE_SHIPPING_THRESHOLD.toLocaleString('en-IN')}
                                            </p>
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Rider Info */}
                            <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-2.5">
                                <p className="text-xs font-semibold text-white">Order Details</p>
                                <div className="grid grid-cols-1 gap-2">
                                    <input
                                        type="text"
                                        aria-label="Your Name"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        placeholder="Full Name *"
                                        className="w-full rounded-lg bg-black/70 border border-white/10 px-3 py-2 text-base md:text-xs text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="tel"
                                            aria-label="Phone Number"
                                            value={customerPhone}
                                            onChange={(e) => setCustomerPhone(e.target.value)}
                                            placeholder="10-Digit Phone *"
                                            className="w-full rounded-lg bg-black/70 border border-white/10 px-3 py-2 text-base md:text-xs text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                        />
                                        <input
                                            type="text"
                                            aria-label="Motorcycle Model"
                                            value={bikeModel}
                                            onChange={(e) => setBikeModel(e.target.value)}
                                            placeholder="Bike (e.g. Hunter 350)"
                                            className="w-full rounded-lg bg-black/70 border border-white/10 px-3 py-2 text-base md:text-xs text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                        />
                                    </div>

                                    {fulfillment === 'courier' && (
                                        <>
                                            <select
                                                aria-label="Ahmedabad Area"
                                                value={ahmedabadArea}
                                                onChange={(e) => setAhmedabadArea(e.target.value)}
                                                className="w-full rounded-lg bg-black/70 border border-white/10 px-3 py-2 text-base md:text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                                            >
                                                {AHMEDABAD_PARTS_AREAS.map((area) => (
                                                    <option key={area} value={area}>
                                                        {area}, Ahmedabad
                                                    </option>
                                                ))}
                                                <option value="Other Ahmedabad Area">Other Ahmedabad Area</option>
                                            </select>
                                            <textarea
                                                rows={2}
                                                aria-label="Ahmedabad Delivery Address"
                                                value={deliveryAddress}
                                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                                placeholder="Full Ahmedabad Courier Address & Pincode *"
                                                className="w-full rounded-lg bg-black/70 border border-white/10 px-3 py-2 text-base md:text-xs text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                                            />
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Quick-Add from Saved Wishlist */}
                            {savedNotInBag.length > 0 && onMoveWishlistToBag && (
                                <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-2">
                                    <p className="text-[11px] font-mono uppercase text-rose-400 flex items-center gap-1.5">
                                        <Heart size={12} className="fill-current" />
                                        Saved in Your Wishlist ({savedNotInBag.length})
                                    </p>
                                    <div className="space-y-1.5">
                                        {savedNotInBag.map((w) => (
                                            <div key={w.id} className="flex items-center justify-between gap-2 text-xs">
                                                <span className="text-gray-300 truncate">{w.name}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => onMoveWishlistToBag(w)}
                                                    className="shrink-0 px-2 py-1 rounded bg-[#ff5e1a]/15 hover:bg-[#ff5e1a] border border-[#ff5e1a]/40 text-[#ff5e1a] hover:text-black font-mono text-[10px] font-bold transition-colors"
                                                >
                                                    + Add {w.price > 0 ? formatINR(w.price) : ''}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer Checkout */}
                {items.length > 0 && !confirmedOrder && (
                    <div className="p-5 border-t border-white/10 bg-[#0f1116] space-y-2.5">
                        {mrpTotal > 0 && (
                            <div className="space-y-1 text-xs">
                                <div className="flex items-center justify-between text-gray-400">
                                    <span>Revised MRP Total</span>
                                    <span className="font-mono line-through tabular-nums">
                                        {formatINR(mrpTotal)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-[#22c55e]">
                                    <span className="inline-flex items-center gap-1">
                                        <Tag size={12} />
                                        Uniform 10% Store Discount
                                    </span>
                                    <span className="font-mono tabular-nums">-{formatINR(discountSaved)}</span>
                                </div>
                                <div className="flex items-center justify-between text-gray-300">
                                    <span>Ahmedabad Shipping</span>
                                    {fulfillment === 'pickup' ? (
                                        <span className="font-mono text-[#22c55e]">FREE (Shop Pickup)</span>
                                    ) : qualifiesFreeShipping ? (
                                        <span className="font-mono text-[#22c55e]">FREE (Cart &gt; ₹3,999)</span>
                                    ) : (
                                        <span className="font-mono text-amber-400 text-[11px]">
                                            Add {formatINR(remainingForFreeShipping)} for FREE
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="flex items-baseline justify-between pt-1 border-t border-white/10">
                            <div>
                                <span className="text-xs text-gray-300 block font-semibold">
                                    {fulfillment === 'courier' ? 'Pre-Paid Total' : 'PostPaid Total'}
                                </span>
                                <span className="text-[10px] font-mono text-gray-500">
                                    Min. 10–15 Days Wait
                                    {quoteOnlyCount > 0 ? ` (+${quoteOnlyCount} quote)` : ''}
                                </span>
                            </div>
                            <span className="text-xl font-black text-white tabular-nums">
                                {netSubtotal > 0 ? formatINR(netSubtotal) : 'Quote on Request'}
                            </span>
                        </div>

                        {submitError && (
                            <p role="alert" className="text-xs text-red-400 font-medium">
                                {submitError}
                            </p>
                        )}

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={handlePlaceOrder}
                            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-sm transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <PackageSearch size={17} />
                            {submitting
                                ? 'Generating Tracking ID...'
                                : fulfillment === 'courier'
                                  ? 'Place Pre-Paid Courier Order'
                                  : 'Place PostPaid Shop Collection Order'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
