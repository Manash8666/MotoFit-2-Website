import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Bike Parts & Accessories Store in Ahmedabad (5,230+ SKUs)',
    description:
        'Exclusively for Ahmedabad riders: Shop 5,230+ MotoFit 2 motorcycle exhausts, fuel tanks, crash guards, fog lights, seats, racks, mirrors & alloy wheels — Uniform 10% Discount & Free Ahmedabad Shipping above ₹3,999.',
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
            'Browse 5,230+ MotoFit 2 parts differentiated by category and bike fitment with Uniform 10% Discount & Free Ahmedabad Shipping above ₹3,999.',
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
            '5,230+ MotoFit 2 parts & accessories exclusively for Ahmedabad riders (Free Shipping above ₹3,999).',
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
