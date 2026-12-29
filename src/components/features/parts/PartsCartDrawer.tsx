'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Trash2, Plus, Minus, ShoppingBag, MessageCircle, Wrench, Truck, Tag } from 'lucide-react';
import { PartCatalogItem, formatINR, getPartImage } from '@/lib/parts-catalog';
import { useBooking } from '@/context/BookingContext';

export interface CartItem {
    part: PartCatalogItem;
    qty: number;
}

interface PartsCartDrawerProps {
    isOpen: boolean;
    items: CartItem[];
    onClose: () => void;
    onUpdateQty: (id: number, qty: number) => void;
    onRemove: (id: number) => void;
    onClearCart: () => void;
}

export function PartsCartDrawer({
    isOpen,
    items,
    onClose,
    onUpdateQty,
    onRemove,
    onClearCart,
}: PartsCartDrawerProps) {
    const { openBooking } = useBooking();
    const [fulfillment, setFulfillment] = useState<'workshop' | 'pickup'>('workshop');
    const [applyCoupon, setApplyCoupon] = useState(true);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [bikeModel, setBikeModel] = useState('');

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
    const pricedSubtotal = items.reduce(
        (sum, item) => sum + (item.part.price > 0 ? item.part.price * item.qty : 0),
        0
    );
    const quoteOnlyCount = items.filter((item) => item.part.price <= 0).reduce((s, i) => s + i.qty, 0);
    const discountAmount = applyCoupon ? Math.round(pricedSubtotal * 0.05) : 0;
    const estimatedTotal = Math.max(0, pricedSubtotal - discountAmount);

    const handleWhatsAppCheckout = () => {
        const lines = items.map(
            (i, idx) =>
                `${idx + 1}. ${i.part.name} (SKU: ${i.part.sku || 'N/A'}) x${i.qty} — ${
                    i.part.price > 0 ? formatINR(i.part.price * i.qty) : 'Price on Request'
                }`
        );

        const message = [
            'MotoFit 2 Ahmedabad Parts Order Inquiry',
            customerName.trim() ? `Customer: ${customerName.trim()}` : null,
            customerPhone.trim() ? `Phone: ${customerPhone.trim()}` : null,
            bikeModel.trim() ? `Bike Model: ${bikeModel.trim()}` : null,
            `Ahmedabad Fulfillment: ${
                fulfillment === 'workshop'
                    ? 'In-Workshop Fitment (Shop No 9, Chandkheda, Ahmedabad)'
                    : 'Ahmedabad Counter Pickup / Local City Delivery Only'
            }`,
            '',
            'Items:',
            ...lines,
            '',
            pricedSubtotal > 0 ? `MRP Subtotal: ${formatINR(pricedSubtotal)}` : null,
            applyCoupon && discountAmount > 0 ? `Coupon MOTOFIT-RIDER-5 (-5%): -${formatINR(discountAmount)}` : null,
            pricedSubtotal > 0 ? `Estimated Total: ${formatINR(estimatedTotal)}` : null,
            quoteOnlyCount > 0 ? `+ ${quoteOnlyCount} quote-on-request item(s)` : null,
        ]
            .filter((x) => x !== null)
            .join('\n');

        window.open(`https://wa.me/917259625881?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    };

    const handleScheduleInstall = () => {
        const summary = items
            .slice(0, 5)
            .map((i) => `${i.part.sku || i.part.name.slice(0, 28)} x${i.qty}`)
            .join(', ');
        onClose();
        openBooking(`Parts Fitment Order (${totalCount} items): ${summary}`);
    };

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
                                MotoFit 2 Parts Desk · Chandkheda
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
                    {items.length === 0 ? (
                        <div className="py-16 text-center space-y-3">
                            <ShoppingBag size={36} className="mx-auto text-gray-600" />
                            <p className="text-sm font-semibold text-white">Your parts bag is empty</p>
                            <p className="text-xs text-gray-400 max-w-xs mx-auto">
                                Browse by part category or filter by your motorcycle model, then add components to request workshop fitment or dispatch.
                            </p>
                        </div>
                    ) : (
                        <>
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
                                                    <Image
                                                        src={getPartImage(part)}
                                                        alt={part.name}
                                                        fill
                                                        sizes="48px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-mono text-[#00d1ff] uppercase truncate">
                                                        {part.brand || 'MotoFit 2'} · {part.type} {part.sku ? `· ${part.sku}` : ''}
                                                    </p>
                                                    <h3 className="text-xs font-semibold text-white leading-snug mt-0.5 line-clamp-2">
                                                        {part.name}
                                                    </h3>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => onRemove(part.id)}
                                                aria-label={`Remove ${part.name}`}
                                                className="p-1.5 rounded text-gray-500 hover:text-red-400 transition-colors shrink-0"
                                            >
                                                <Trash2 size={14} />
                                            </button>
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
                                            <span className="text-sm font-bold text-[#ff5e1a] tabular-nums">
                                                {part.price > 0 ? formatINR(part.price * qty) : 'Quote on Request'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Fulfillment Choice */}
                            <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-2.5">
                                <p className="text-xs font-semibold text-white">Ahmedabad Fulfillment Method</p>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setFulfillment('workshop')}
                                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                                            fulfillment === 'workshop'
                                                ? 'bg-[#ff5e1a]/15 border-[#ff5e1a] text-white'
                                                : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <Wrench size={13} />
                                        Chandkheda Install
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFulfillment('pickup')}
                                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                                            fulfillment === 'pickup'
                                                ? 'bg-[#00d1ff]/15 border-[#00d1ff] text-white'
                                                : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <Truck size={13} />
                                        Ahmedabad Pickup
                                    </button>
                                </div>
                                <p className="text-[11px] text-gray-400">
                                    Available strictly inside Ahmedabad city limits (no outside-Ahmedabad shipping).
                                </p>
                            </div>

                            {/* Rider Info */}
                            <div className="rounded-xl bg-[#11131a] border border-white/10 p-3.5 space-y-2.5">
                                <p className="text-xs font-semibold text-white">Rider Details (Optional)</p>
                                <div className="grid grid-cols-1 gap-2">
                                    <input
                                        type="text"
                                        aria-label="Your Name"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        placeholder="Your Name"
                                        className="w-full rounded-lg bg-black/70 border border-white/10 px-3 py-2 text-base md:text-xs text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="tel"
                                            aria-label="Phone Number"
                                            value={customerPhone}
                                            onChange={(e) => setCustomerPhone(e.target.value)}
                                            placeholder="Phone (+91...)"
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
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer Checkout */}
                {items.length > 0 && (
                    <div className="p-5 border-t border-white/10 bg-[#0f1116] space-y-3">
                        <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                            <span className="inline-flex items-center gap-1.5 text-gray-300">
                                <input
                                    type="checkbox"
                                    checked={applyCoupon}
                                    onChange={(e) => setApplyCoupon(e.target.checked)}
                                    className="accent-[#22c55e] w-4 h-4 rounded"
                                />
                                <Tag size={13} className="text-[#22c55e]" />
                                Apply <span className="font-mono font-bold text-[#22c55e]">MOTOFIT-RIDER-5</span> (5% off)
                            </span>
                            {discountAmount > 0 && (
                                <span className="font-mono text-[#22c55e]">-{formatINR(discountAmount)}</span>
                            )}
                        </label>

                        <div className="flex items-baseline justify-between pt-1">
                            <span className="text-xs text-gray-400">
                                Estimated Subtotal
                                {quoteOnlyCount > 0 && ` (+${quoteOnlyCount} quote items)`}
                            </span>
                            <span className="text-xl font-black text-white tabular-nums">
                                {pricedSubtotal > 0 ? formatINR(estimatedTotal) : 'Quote on Request'}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                            <button
                                type="button"
                                onClick={handleWhatsAppCheckout}
                                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                <MessageCircle size={17} />
                                Checkout Order via WhatsApp
                            </button>
                            <button
                                type="button"
                                onClick={handleScheduleInstall}
                                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                            >
                                <Wrench size={14} className="text-[#00d1ff]" />
                                Schedule Workshop Installation Slot
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
