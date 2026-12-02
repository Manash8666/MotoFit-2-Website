import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Genuine Spare Parts, Motul Oils & Performance Upgrades',
    description: 'Genuine OEM spares and performance upgrades across scooters, commuters, touring machines, cruisers, and superbikes at MotoFit 2 Ahmedabad.',
    alternates: { canonical: 'https://motofit2.in/parts' },
};

export default function PartsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
