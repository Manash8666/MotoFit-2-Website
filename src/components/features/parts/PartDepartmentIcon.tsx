'use client';

import React from 'react';
import {
    Wind,
    Shield,
    Zap,
    Armchair,
    Briefcase,
    Smartphone,
    Layers,
    Disc,
    PackageCheck,
} from 'lucide-react';
import { DepartmentId } from '@/lib/parts-catalog';

export function PartDepartmentIcon({
    dept,
    size = 16,
    className,
}: {
    dept: DepartmentId;
    size?: number;
    className?: string;
}) {
    switch (dept) {
        case 'Exhausts & Headers':
            return <Wind size={size} className={className} aria-hidden="true" />;
        case 'Crash Guards & Armor':
            return <Shield size={size} className={className} aria-hidden="true" />;
        case 'Lighting & Electricals':
            return <Zap size={size} className={className} aria-hidden="true" />;
        case 'Seats, Controls & Covers':
            return <Armchair size={size} className={className} aria-hidden="true" />;
        case 'Touring & Luggage':
            return <Briefcase size={size} className={className} aria-hidden="true" />;
        case 'Cockpit, Mounts & Tech':
            return <Smartphone size={size} className={className} aria-hidden="true" />;
        case 'Body, Windshields & Styling':
            return <Layers size={size} className={className} aria-hidden="true" />;
        case 'Wheels, Tyres & Stands':
            return <Disc size={size} className={className} aria-hidden="true" />;
        case 'Combos, Performance & Gear':
        default:
            return <PackageCheck size={size} className={className} aria-hidden="true" />;
    }
}
