'use client';

import React, { useEffect, useState } from 'react';
import {
    X,
    ShoppingBag,
    Plus,
    Minus,
    MessageCircle,
    Wrench,
    CheckCircle2,
    Heart,
    GitCompareArrows,
    Share2,
    Check,
    Bike,
} from 'lucide-react';
import { PartCatalogItem, formatINR, getDepartmentMeta } from '@/lib/parts-catalog';
import { PartDepartmentIcon } from './PartDepartmentIcon';
import { PartVisualMedia } from './PartVisualMedia';

interface PartQuickViewModalProps {
    part: PartCatalogItem | null;
    inCartQty: number;
    isWishlisted?: boolean;
    isCompared?: boolean;
    garageBikes?: string[];
    relatedParts?: PartCatalogItem[];
    onClose: () => void;
    onAddToCart: (part: PartCatalogItem, qty: number) => void;
    onSelectFitment: (bike: string) => void;
    onToggleWishlist?: (part: PartCatalogItem) => void;
    onToggleCompare?: (part: PartCatalogItem) => void;
    onInspectPart?: (part: PartCatalogItem) => void;
}

export function PartQuickViewModal({
    part,
    inCartQty,
    isWishlisted = false,
    isCompared = false,
    garageBikes = [],
    relatedParts = [],
    onClose,
    onAddToCart,
    onSelectFitment,
    onToggleWishlist,
    onToggleCompare,
    onInspectPart,
}: PartQuickViewModalProps) {
    const [qty, setQty] = useState(1);
    const [copiedLink, setCopiedLink] = useState(false);

    useEffect(() => {
        setQty(1);
        setCopiedLink(false);
    }, [part?.id]);

    useEffect(() => {
        if (!part) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [part, onClose]);

    if (!part) return null;

    const deptMeta = getDepartmentMeta(part.dept);
    const savedAmount = part.price > 0 && part.mrp > part.price ? part.mrp - part.price : 0;
    const matchedGarageBikes = garageBikes.filter((g) => part.fitment.includes(g));
    const isUniversal = part.brands.includes('Universal');

    const handleCopyShareLink = async () => {
        try {
            const url = new URL(window.location.href);
            url.search = `?sku=${encodeURIComponent(part.sku || String(part.id))}`;
            await navigator.clipboard.writeText(url.toString());
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 1800);
        } catch {
            // Safe clipboard ignore
        }
    };
    const whatsappHref = `https://wa.me/917259625881?text=${encodeURIComponent(
        `Hi MotoFit 2, I want to order / check fitment for your MotoFit 2 product:\nPart: ${part.name}\nSKU: ${part.sku || 'N/A'}\nPrice Listed: ${formatINR(part.price)}\nQuantity: ${qty}`
    )}`;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="part-quickview-title"
            className="fixed inset-0 z-[95] flex items-center justify-center p-4"
        >
            <button
                type="button"
                aria-label="Close part details"
                onClick={onClose}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm border-0 cursor-default"
            />
            <div className="relative z-10 w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#0c0d10] border border-[#2a2d36] shadow-2xl">
                {/* Header strip */}
                <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#0c0d10]/95 backdrop-blur-md border-b border-white/10">
                    <div className="flex items-center gap-2 min-w-0">
                        <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border border-white/10 bg-white/5"
                            style={{ color: deptMeta.accentHex }}
                        >
                            <PartDepartmentIcon dept={part.dept} size={13} />
                            {part.type}
                        </span>
                        {part.sku && (
                            <span className="px-2 py-1 rounded bg-black/70 border border-white/10 text-[11px] font-mono text-gray-300">
                                SKU: {part.sku}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={handleCopyShareLink}
                            aria-label="Copy direct SKU link"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-mono text-gray-300 transition-colors"
                        >
                            {copiedLink ? <Check size={13} className="text-[#22c55e]" /> : <Share2 size={13} />}
                            <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
                        </button>
                        {onToggleWishlist && (
                            <button
                                type="button"
                                onClick={() => onToggleWishlist(part)}
                                aria-label={isWishlisted ? 'Remove from saved wishlist' : 'Save to wishlist'}
                                className={`p-2 rounded-lg border transition-colors ${
                                    isWishlisted
                                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                                }`}
                            >
                                <Heart size={15} className={isWishlisted ? 'fill-current' : ''} />
                            </button>
                        )}
                        {onToggleCompare && (
                            <button
                                type="button"
                                onClick={() => onToggleCompare(part)}
                                aria-label={isCompared ? 'Remove from comparison' : 'Compare part'}
                                className={`p-2 rounded-lg border transition-colors ${
                                    isCompared
                                        ? 'bg-[#00d1ff]/20 border-[#00d1ff] text-[#00d1ff]'
                                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                                }`}
                            >
                                <GitCompareArrows size={15} />
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close part details"
                            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-5 sm:p-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 items-start">
                        <div className="sm:col-span-2 relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-[#0c0d10]">
                            <PartVisualMedia
                                part={part}
                                sizes="(max-width: 640px) 100vw, 260px"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded bg-[#ff5e1a] text-black text-[10px] font-black uppercase tracking-wider">
                                    {part.brand || 'MotoFit 2'}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#22c55e] text-black text-[10px] font-black uppercase tracking-wider">
                                    In Stock
                                </span>
                            </div>
                            <div className="absolute bottom-3 left-3 right-3">
                                <p className="text-[10px] font-mono uppercase tracking-wider text-gray-300">
                                    MotoFit 2 Hardware
                                </p>
                                <p className="text-xs font-bold text-white">{part.dept}</p>
                            </div>
                        </div>

                        <div className="sm:col-span-3 space-y-3">
                            <h2 id="part-quickview-title" className="text-lg sm:text-xl font-bold text-white leading-snug">
                                {part.name}
                            </h2>

                            <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                                <span className="text-2xl sm:text-3xl font-black text-[#ff5e1a] tabular-nums">
                                    {formatINR(part.price)}
                                </span>
                                {part.mrp > part.price && part.price > 0 && (
                                    <>
                                        <span className="text-sm font-mono text-gray-500 line-through tabular-nums">
                                            {formatINR(part.mrp)}
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-[#22c55e]/15 border border-[#22c55e]/40 text-[11px] font-mono font-bold text-[#22c55e]">
                                            10% OFF · Save {formatINR(savedAmount)}
                                        </span>
                                    </>
                                )}
                            </div>

                            {garageBikes.length > 0 && (matchedGarageBikes.length > 0 || isUniversal) && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#00d1ff]/10 border border-[#00d1ff]/35 text-[11px] font-mono text-[#00d1ff]">
                                    <Bike size={13} />
                                    <span>
                                        {matchedGarageBikes.length > 0
                                            ? `Direct Fit for Your ${matchedGarageBikes[0]}`
                                            : 'Universal Fit for Your Garage Bike'}
                                    </span>
                                </div>
                            )}

                            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                                <span className="px-2 py-0.5 rounded bg-[#22c55e]/20 border border-[#22c55e]/40 text-[#22c55e] font-bold">
                                    In Stock · Ready to Order
                                </span>
                                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-200">
                                    Min. 10–15 Days Waiting Period
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#22c55e]/10 border border-[#22c55e]/30 text-[#22c55e]">
                                    Free Shipping Above ₹3,999
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#ff5e1a]/10 border border-[#ff5e1a]/30 text-[#ff5e1a]">
                                    PostPaid Kirtan Complex Pickup · Pre-Paid Ahmedabad Courier
                                </span>
                            </div>

                            <p className="text-xs text-gray-400 leading-relaxed flex items-start gap-2 pt-1">
                                <Wrench size={14} className="text-[#00d1ff] shrink-0 mt-0.5" aria-hidden="true" />
                                <span>{deptMeta.installNote}</span>
                            </p>
                        </div>
                    </div>

                    {/* Compatible Vehicles */}
                    <div className="rounded-xl bg-[#111318] border border-white/10 p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-white">
                                Compatible Vehicles ({part.fitment.length})
                            </p>
                            <span className="text-[11px] text-gray-400">
                                Click any model to filter store
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {part.fitment.map((bike) => (
                                <button
                                    key={bike}
                                    type="button"
                                    onClick={() => {
                                        onSelectFitment(bike);
                                        onClose();
                                    }}
                                    className="px-2.5 py-1 rounded-md bg-black/70 border border-white/10 hover:border-[#ff5e1a]/60 hover:text-white text-xs text-gray-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                >
                                    {bike}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Sub-type differentiation */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
                        <CheckCircle2 size={14} className="text-[#22c55e]" aria-hidden="true" />
                        <span>Sub-Category:</span>
                        {part.subTypes.map((st) => (
                            <span
                                key={st}
                                className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-200 font-mono text-[11px]"
                            >
                                {st}
                            </span>
                        ))}
                        {inCartQty > 0 && (
                            <span className="ml-auto text-[#00d1ff] font-mono text-xs">
                                Already in bag: {inCartQty}
                            </span>
                        )}
                    </div>

                    {/* Purchase Actions */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-white/10">
                        <div className="inline-flex items-center justify-between sm:justify-start gap-2 rounded-xl bg-[#151820] border border-white/15 px-2 py-1.5">
                            <button
                                type="button"
                                onClick={() => setQty((q) => Math.max(1, q - 1))}
                                aria-label="Decrease quantity"
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                            >
                                <Minus size={15} />
                            </button>
                            <span className="w-8 text-center font-mono text-sm font-bold text-white tabular-nums">
                                {qty}
                            </span>
                            <button
                                type="button"
                                onClick={() => setQty((q) => Math.min(20, q + 1))}
                                aria-label="Increase quantity"
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                            >
                                <Plus size={15} />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                onAddToCart(part, qty);
                                onClose();
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <ShoppingBag size={17} />
                            Add to Order Bag
                        </button>

                        <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#4ade80] font-semibold text-sm transition-colors"
                        >
                            <MessageCircle size={17} />
                            WhatsApp Order
                        </a>
                    </div>

                    {/* Related Compatible Cross-Sell Parts */}
                    {relatedParts.length > 0 && onInspectPart && (
                        <div className="pt-4 border-t border-white/10 space-y-3">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-300">
                                Complete Your Build — Compatible Add-Ons
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {relatedParts.map((rel) => (
                                    <button
                                        key={rel.id}
                                        type="button"
                                        onClick={() => onInspectPart(rel)}
                                        className="flex items-center gap-3 p-2.5 rounded-xl bg-[#12141b] hover:bg-[#191d28] border border-white/10 text-left transition-colors"
                                    >
                                        <div className="relative w-14 h-11 rounded-lg overflow-hidden border border-white/10 bg-black shrink-0">
                                            <PartVisualMedia part={rel} sizes="56px" compact />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-semibold text-white line-clamp-1">
                                                {rel.name}
                                            </p>
                                            <p className="text-[10px] font-mono text-gray-400">
                                                {rel.type} · <span className="text-[#ff5e1a] font-bold">{formatINR(rel.price)}</span>
                                            </p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
