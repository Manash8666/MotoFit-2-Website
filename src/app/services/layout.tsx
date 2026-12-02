import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Motorcycle Services & Dyno Tuning Lab',
    description: 'Precision motorcycle engine overhauls with 1-year warranty, ECU remapping, suspension calibration, and periodic servicing in Ahmedabad.',
    alternates: { canonical: 'https://motofit2.in/services' },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
