import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Build Gallery & Wall of Roar',
    description: 'Custom Royal Enfield builds, Kawasaki Ninja dyno tunes, Pulsar 235cc big bore kits, and restoration projects from MotoFit 2 Chandkheda.',
    alternates: { canonical: 'https://motofit2.in/gallery' },
};

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
    return children;
}
