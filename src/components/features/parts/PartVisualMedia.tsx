'use client';

import React from 'react';
import Image from 'next/image';
import { PartCatalogItem, getDepartmentMeta, getPartImage } from '@/lib/parts-catalog';

function renderCategoryVector(partType: string, accentHex: string) {
    // Detailed dark-studio vector product artwork matched strictly by item sub-type
    if (partType === 'Riding Gloves') {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                {/* Knuckle armor gauntlet silhouette */}
                <path
                    d="M84 148 L72 96 L64 74 C62 67 71 62 76 69 L84 82 L84 44 C84 36 96 36 96 44 L98 76 L104 34 C104 26 116 26 116 34 L117 75 L125 36 C126 28 138 30 137 38 L134 78 L144 48 C146 41 157 44 155 52 L144 98 L142 148 Z"
                    fill="#181b22"
                    stroke="#d1d5db"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                />
                {/* Carbon knuckle shell */}
                <rect x="83" y="80" width="58" height="14" rx="7" fill="#0c0d10" stroke={accentHex} strokeWidth="2.2" />
                <circle cx="94" cy="87" r="2.5" fill={accentHex} />
                <circle cx="106" cy="87" r="2.5" fill={accentHex} />
                <circle cx="118" cy="87" r="2.5" fill={accentHex} />
                <circle cx="130" cy="87" r="2.5" fill={accentHex} />
                {/* Wrist Velcro cuff */}
                <rect x="82" y="126" width="60" height="14" rx="4" fill="#101218" stroke="#6b7280" strokeWidth="1.8" />
                <line x1="90" y1="133" x2="132" y2="133" stroke={accentHex} strokeWidth="2" strokeDasharray="6 4" />
            </svg>
        );
    }

    if (partType === 'Helmet' || partType === 'Riding Mask') {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <path
                    d="M58 106 C58 56 94 34 134 38 C168 42 184 72 180 112 L170 134 C150 144 88 144 62 126 Z"
                    fill="#181b22"
                    stroke="#e5e7eb"
                    strokeWidth="2.5"
                />
                <path
                    d="M118 60 L176 66 C181 82 179 98 172 108 L116 102 C108 92 108 72 118 60 Z"
                    fill="#090b10"
                    stroke={accentHex}
                    strokeWidth="2.2"
                />
                <path d="M126 70 L166 74" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
                <path d="M68 118 C92 124 130 124 166 116" stroke={accentHex} strokeWidth="2" />
            </svg>
        );
    }

    if (partType === 'Riding Shoes' || partType === 'Riding Gear') {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <path
                    d="M72 42 L116 42 L122 96 L170 114 C178 117 180 132 170 136 L68 136 L72 42 Z"
                    fill="#181b22"
                    stroke="#e5e7eb"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                />
                <path d="M66 136 L174 136 L172 144 L66 144 Z" fill="#0b0d12" stroke={accentHex} strokeWidth="2" />
                <rect x="82" y="64" width="28" height="10" rx="3" fill="#0b0d12" stroke={accentHex} strokeWidth="1.8" />
                <circle cx="152" cy="126" r="5" stroke="#9ca3af" strokeWidth="2" />
            </svg>
        );
    }

    if (
        partType === 'Top Box' ||
        partType === 'Saddle Bags' ||
        partType === 'Tank Bags' ||
        partType === 'Bags / Luggage' ||
        partType === 'Jerry Can' ||
        partType === 'Bottle Holder' ||
        partType === 'Body Cover'
    ) {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <rect x="58" y="46" width="124" height="92" rx="10" fill="#181b22" stroke="#e5e7eb" strokeWidth="2.4" />
                <path d="M58 72 L182 72" stroke={accentHex} strokeWidth="2.2" />
                <rect x="104" y="64" width="32" height="16" rx="3" fill="#0b0d12" stroke={accentHex} strokeWidth="2" />
                <path d="M72 46 L72 138 M168 46 L168 138" stroke="#4b5563" strokeWidth="1.8" />
                <path d="M96 46 L96 36 L144 36 L144 46" stroke="#d1d5db" strokeWidth="2.2" />
            </svg>
        );
    }

    if (partType === 'Alloy Wheel' || partType === 'Bike Lock') {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <circle cx="120" cy="90" r="54" fill="#151820" stroke="#e5e7eb" strokeWidth="3" />
                <circle cx="120" cy="90" r="42" stroke={accentHex} strokeWidth="2" strokeDasharray="10 6" />
                <circle cx="120" cy="90" r="14" fill="#0c0d10" stroke="#e5e7eb" strokeWidth="2.2" />
                <path
                    d="M120 38 L120 76 M120 104 L120 142 M68 90 L106 90 M134 90 L172 90 M83 53 L110 80 M130 100 L157 127 M157 53 L130 80 M110 100 L83 127"
                    stroke="#9ca3af"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                />
            </svg>
        );
    }

    if (partType === 'Mirror') {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <circle cx="90" cy="70" r="32" fill="#181b22" stroke="#e5e7eb" strokeWidth="2.5" />
                <circle cx="90" cy="70" r="24" fill="#0c0d10" stroke={accentHex} strokeWidth="1.8" />
                <path d="M114 92 L152 132 L176 132" stroke="#d1d5db" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="176" cy="132" r="7" fill={accentHex} />
            </svg>
        );
    }

    if (
        partType === 'Mobile Holder' ||
        partType === 'Helmet Bluetooth' ||
        partType === 'Electronics / Navigation' ||
        partType === 'Mounts & Chargers' ||
        partType === 'Mounts & Clamps' ||
        partType === 'Motorcycle Speaker'
    ) {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <rect x="82" y="34" width="76" height="112" rx="12" fill="#181b22" stroke="#e5e7eb" strokeWidth="2.4" />
                <rect x="92" y="46" width="56" height="82" rx="6" fill="#0a0d14" stroke={accentHex} strokeWidth="2" />
                <path d="M74 68 L82 68 M74 110 L82 110 M158 68 L166 68 M158 110 L166 110" stroke={accentHex} strokeWidth="3.5" strokeLinecap="round" />
                <path d="M108 136 L132 136" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
            </svg>
        );
    }

    if (partType === 'Custom Tank / Cover' || partType === 'Tank Pads & Straps') {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <path
                    d="M46 116 C48 64 96 42 152 48 C184 52 198 78 190 108 L156 128 L58 128 Z"
                    fill="#181b22"
                    stroke="#e5e7eb"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                />
                <ellipse cx="122" cy="56" rx="12" ry="5" fill="#0b0d12" stroke={accentHex} strokeWidth="2" />
                <path d="M68 96 C100 84 136 86 172 98" stroke={accentHex} strokeWidth="2.4" strokeLinecap="round" />
            </svg>
        );
    }

    if (
        partType === 'Windshield / Visor' ||
        partType === 'Fairing / Body Panel' ||
        partType === 'Mud Guard / Fender' ||
        partType === 'Wind Deflector' ||
        partType === 'Winglet' ||
        partType === 'Tron Kit' ||
        partType === 'Sticker / PPF / Lamination'
    ) {
        return (
            <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
                <path
                    d="M78 138 L92 46 C96 34 144 34 148 46 L162 138 C142 146 98 146 78 138 Z"
                    fill="#141923"
                    stroke="#e5e7eb"
                    strokeWidth="2.4"
                />
                <path d="M100 54 L140 54" stroke={accentHex} strokeWidth="2" strokeLinecap="round" />
                <circle cx="96" cy="116" r="4" fill={accentHex} />
                <circle cx="144" cy="116" r="4" fill={accentHex} />
            </svg>
        );
    }

    // Performance / Air Filter, Accessory Combo, Misc
    return (
        <svg viewBox="0 0 240 180" className="w-40 h-28" fill="none" aria-hidden="true">
            <rect x="64" y="48" width="112" height="84" rx="12" fill="#161922" stroke="#e5e7eb" strokeWidth="2.2" />
            <circle cx="120" cy="90" r="24" fill="#0b0d12" stroke={accentHex} strokeWidth="2.4" />
            <path d="M120 72 L120 108 M102 90 L138 90" stroke={accentHex} strokeWidth="2.4" strokeLinecap="round" />
            <rect x="76" y="60" width="18" height="6" rx="2" fill="#6b7280" />
            <rect x="146" y="60" width="18" height="6" rx="2" fill="#6b7280" />
        </svg>
    );
}

export function PartVisualMedia({
    part,
    sizes,
    compact = false,
}: {
    part: PartCatalogItem;
    sizes: string;
    compact?: boolean;
}) {
    const rasterSrc = getPartImage(part);
    const deptMeta = getDepartmentMeta(part.dept);

    if (rasterSrc) {
        return (
            <Image
                src={rasterSrc}
                alt={part.name}
                fill
                sizes={sizes}
                className="object-cover"
            />
        );
    }

    return (
        <div
            className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
            style={{
                background: `radial-gradient(circle at 50% 42%, ${deptMeta.accentHex}20 0%, #0d0f15 62%, #08090c 100%)`,
            }}
        >
            {renderCategoryVector(part.type, deptMeta.accentHex)}
            {!compact && (
                <span className="mt-1 text-[10px] font-mono uppercase tracking-widest text-gray-400">
                    {part.type}
                </span>
            )}
        </div>
    );
}
