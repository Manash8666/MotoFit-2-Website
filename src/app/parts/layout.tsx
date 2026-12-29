import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Bike Parts & Accessories Store in Ahmedabad (1,554+ SKUs)',
    description:
        'Exclusively for Ahmedabad riders: Shop 1,554+ MotoFit 2 motorcycle exhausts, crash guards, fog lights, seats, racks, mirrors & alloy wheels for counter pickup, local Ahmedabad delivery & workshop fitment at Shop No 9, Chandkheda, Ahmedabad.',
    keywords: [
        'bike parts Ahmedabad',
        'motorcycle accessories Chandkheda',
        'Royal Enfield accessories Ahmedabad',
        'Jawa Yezdi parts Ahmedabad',
        'HJG fog light installation Ahmedabad',
        'crash guard leg guard Chandkheda New CG Road',
        'two wheeler spare parts Motera Sabarmati Ahmedabad',
        'MotoFit 2 Ahmedabad parts store',
    ],
    alternates: { canonical: 'https://motofit2.in/parts' },
    openGraph: {
        title: 'MotoFit 2 Parts Store — Exclusive Ahmedabad Motorcycle Hardware Catalog',
        description:
            'Browse 1,554+ MotoFit 2 parts differentiated by category and bike fitment. Available exclusively in Ahmedabad for Chandkheda Shop No 9 installation & local Ahmedabad pickup.',
        url: 'https://motofit2.in/parts',
        siteName: 'MotoFit 2 Ahmedabad',
        locale: 'en_IN',
        type: 'website',
        images: [
            {
                url: '/images/parts-ai/exhaust-silencer.jpg',
                width: 1200,
                height: 900,
                alt: 'MotoFit 2 Ahmedabad Motorcycle Parts Store — Exhausts, Crash Guards & Touring Gear',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'MotoFit 2 Bike Parts Store — Ahmedabad Only',
        description:
            '1,554+ MotoFit 2 parts & accessories exclusively for Ahmedabad riders at Shop No 9, Chandkheda.',
        images: ['/images/parts-ai/exhaust-silencer.jpg'],
    },
    other: {
        'geo.region': 'IN-GJ',
        'geo.placename': 'Ahmedabad, Gujarat',
        'geo.position': '23.109;72.593',
        ICBM: '23.109, 72.593',
    },
};

export default function PartsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
