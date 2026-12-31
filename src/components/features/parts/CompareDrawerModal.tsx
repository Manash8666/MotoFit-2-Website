'use client';

import React, { useEffect } from 'react';
import { X, ShoppingBag, Trash2, CheckCircle2, Truck, Wrench } from 'lucide-react';
import {
    PartCatalogItem,
    FREE_SHIPPING_THRESHOLD,
    formatINR,
    getDepartmentMeta,
} from '@/lib/parts-catalog';
import { PartVisualMedia } from './PartVisualMedia';

interface CompareDrawerModalProps {
    isOpen: boolean;
    items: PartCatalogItem[];
    onClose: () => void;
    onRemove: (id: number) => void;
    onClear: () => void;
    onAddToCart: (part: PartCatalogItem, qty?: number) => void;
}

export function CompareDrawerModal({
    isOpen,
    items,
    onClose,
    onRemove,
    onClear,
    onAddToCart,
}: CompareDrawerModalProps) {
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    if (!isOpen || items.length === 0) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Compare Motorcycle Parts Side by Side"
            className="fixed inset-0 z-[105] flex items-center justify-center p-4"
        >
            <button
                type="button"
                aria-label="Close comparison"
                onClick={onClose}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm border-0 cursor-default"
            />

            <div className="relative z-10 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0b0c10] border border-white/15 shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#101218]/95 backdrop-blur border-b border-white/10">
                    <div>
                        <h2 className="text-sm sm:text-base font-black uppercase text-white tracking-wide">
                            Side-by-Side Spec Compare ({items.length}/4)
                        </h2>
                        <p className="text-[11px] font-mono text-gray-400">
                            Compare revised MRP, Uniform 10% Off price, fitment, and shipping perks
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                onClear();
                                onClose();
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-gray-400 hover:text-red-400 hover:bg-white/5"
                        >
                            Clear All
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close compare modal"
                            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Responsive Comparison Matrix */}
                <div className="p-5 overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left">
                        <thead>
                            <tr>
                                <th className="w-40 py-3 pr-4 text-xs font-mono uppercase text-gray-500 align-top">
                                    Specification
                                </th>
                                {items.map((item) => (
                                    <th key={item.id} className="p-3 align-top min-w-[200px] border-l border-white/10">
                                        <div className="space-y-2.5">
                                            <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-[#08090c]">
                                                <PartVisualMedia part={item} sizes="240px" />
                                                <button
                                                    type="button"
                                                    onClick={() => onRemove(item.id)}
                                                    aria-label={`Remove ${item.name} from compare`}
                                                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 text-gray-300 hover:text-red-400 border border-white/10"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                            <p className="text-xs font-bold text-white leading-snug line-clamp-2">
                                                {item.name}
                                            </p>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-white/10 text-xs">
                            <tr>
                                <td className="py-3 pr-4 font-mono text-gray-400">Sale Price (10% Off)</td>
                                {items.map((item) => (
                                    <td key={item.id} className="p-3 border-l border-white/10">
                                        <span className="text-base font-black text-[#ff5e1a] tabular-nums">
                                            {formatINR(item.price)}
                                        </span>
                                        {item.mrp > item.price && item.price > 0 && (
                                            <span className="block text-[11px] font-mono text-gray-500 line-through">
                                                MRP {formatINR(item.mrp)}
                                            </span>
                                        )}
                                    </td>
                                ))}
                            </tr>

                            <tr>
                                <td className="py-3 pr-4 font-mono text-gray-400">You Save</td>
                                {items.map((item) => {
                                    const saved = item.price > 0 ? Math.max(0, item.mrp - item.price) : 0;
                                    return (
                                        <td key={item.id} className="p-3 border-l border-white/10 font-mono text-[#22c55e] font-semibold">
                                            {saved > 0 ? `${formatINR(saved)} (10% Off)` : 'Custom Quote'}
                                        </td>
                                    );
                                })}
                            </tr>

                            <tr>
                                <td className="py-3 pr-4 font-mono text-gray-400">Stock &amp; Lead Time</td>
                                {items.map((item) => (
                                    <td key={item.id} className="p-3 border-l border-white/10">
                                        <span className="inline-flex items-center gap-1 text-[#22c55e] font-semibold">
                                            <CheckCircle2 size={13} /> In Stock
                                        </span>
                                        <span className="block text-[11px] font-mono text-gray-400 mt-0.5">
                                            10–15 Days Min. Wait
                                        </span>
                                    </td>
                                ))}
                            </tr>

                            <tr>
                                <td className="py-3 pr-4 font-mono text-gray-400">Ahmedabad Shipping</td>
                                {items.map((item) => {
                                    const free = item.price > FREE_SHIPPING_THRESHOLD;
                                    return (
                                        <td key={item.id} className="p-3 border-l border-white/10">
                                            {free ? (
                                                <span className="inline-flex items-center gap-1 text-[#22c55e] font-semibold">
                                                    <Truck size={13} /> Qualifies FREE (&gt; ₹3,999)
                                                </span>
                                            ) : item.price > 0 ? (
                                                <span className="text-[11px] font-mono text-amber-400">
                                                    Add {formatINR(FREE_SHIPPING_THRESHOLD + 1 - item.price)} for FREE
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">On Confirmation</span>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>

                            <tr>
                                <td className="py-3 pr-4 font-mono text-gray-400">SKU &amp; Type</td>
                                {items.map((item) => (
                                    <td key={item.id} className="p-3 border-l border-white/10">
                                        <span className="font-mono text-[#00d1ff] block">{item.sku}</span>
                                        <span className="text-gray-300">{item.type}</span>
                                    </td>
                                ))}
                            </tr>

                            <tr>
                                <td className="py-3 pr-4 font-mono text-gray-400">Compatible Bikes</td>
                                {items.map((item) => (
                                    <td key={item.id} className="p-3 border-l border-white/10 text-gray-300">
                                        <div className="flex flex-wrap gap-1">
                                            {item.fitment.slice(0, 4).map((b) => (
                                                <span
                                                    key={b}
                                                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px]"
                                                >
                                                    {b}
                                                </span>
                                            ))}
                                            {item.fitment.length > 4 && (
                                                <span className="text-[10px] font-mono text-[#00d1ff]">
                                                    +{item.fitment.length - 4} more
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                ))}
                            </tr>

                            <tr>
                                <td className="py-3 pr-4 font-mono text-gray-400">Workshop Fitment</td>
                                {items.map((item) => {
                                    const meta = getDepartmentMeta(item.dept);
                                    return (
                                        <td key={item.id} className="p-3 border-l border-white/10 text-[11px] text-gray-400">
                                            <span className="inline-flex items-start gap-1">
                                                <Wrench size={12} className="text-[#00d1ff] shrink-0 mt-0.5" />
                                                {meta.installNote}
                                            </span>
                                        </td>
                                    );
                                })}
                            </tr>

                            <tr>
                                <td className="py-3 pr-4" />
                                {items.map((item) => (
                                    <td key={item.id} className="p-3 border-l border-white/10">
                                        <button
                                            type="button"
                                            onClick={() => onAddToCart(item, 1)}
                                            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-xs transition-colors"
                                        >
                                            <ShoppingBag size={14} />
                                            Add to Order Bag
                                        </button>
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
