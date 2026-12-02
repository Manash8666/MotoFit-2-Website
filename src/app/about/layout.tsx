import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'About Our Engineers & Team',
    description: 'Meet Akshat Mohanty, Mansi, Munna Gujili, Kunal Thakor, Goarav Thakor, and Samael M. at MotoFit 2 Chandkheda, Ahmedabad.',
    alternates: { canonical: 'https://motofit2.in/about' },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
    return children;
}
