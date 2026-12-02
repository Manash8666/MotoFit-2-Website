import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Technical Intel & Engineering Blog',
    description: 'Engineering deep dives on 1-year engine warranties, E20 fuel defense, dyno ECU mapping, suspension calibration, and Ladakh prep.',
    alternates: { canonical: 'https://motofit2.in/blog' },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
    return children;
}
