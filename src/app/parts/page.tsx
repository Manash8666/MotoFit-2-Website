import PartsStoreClient from '@/components/features/PartsStoreClient';
import {
    AHMEDABAD_PARTS_AREAS,
    AHMEDABAD_PARTS_FAQS,
    DEPARTMENTS,
    PARTS_CATALOG,
} from '@/lib/parts-catalog';

export default function PartsPage() {
    const storeSchema = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'AutoPartsStore',
                '@id': 'https://motofit2.in/parts#store',
                name: 'MotoFit 2 Parts Store Ahmedabad',
                url: 'https://motofit2.in/parts',
                telephone: '+917259625881',
                priceRange: '₹75 - ₹2,00,475',
                currenciesAccepted: 'INR',
                paymentAccepted: 'Cash, UPI, Credit Card, Debit Card',
                address: {
                    '@type': 'PostalAddress',
                    streetAddress: 'Shop No 9, Kirtan Complex, Nigam Nagar, New CG Road',
                    addressLocality: 'Chandkheda',
                    addressRegion: 'Ahmedabad, Gujarat',
                    postalCode: '382424',
                    addressCountry: 'IN',
                },
                geo: {
                    '@type': 'GeoCoordinates',
                    latitude: 23.109,
                    longitude: 72.593,
                },
                areaServed: [
                    { '@type': 'City', name: 'Ahmedabad' },
                    ...AHMEDABAD_PARTS_AREAS.map((area) => ({
                        '@type': 'Place',
                        name: `${area}, Ahmedabad`,
                    })),
                ],
                hasOfferCatalog: {
                    '@type': 'OfferCatalog',
                    name: 'MotoFit 2 Ahmedabad Bike Parts & Accessories Catalog',
                    numberOfItems: PARTS_CATALOG.length,
                    itemListElement: DEPARTMENTS.map((dept, index) => ({
                        '@type': 'OfferCatalog',
                        position: index + 1,
                        name: `${dept.id} — Ahmedabad`,
                        description: `${dept.description} Available exclusively in Ahmedabad at Shop No 9, Chandkheda.`,
                    })),
                },
                sameAs: [
                    'https://www.instagram.com/motofit_2/',
                    'https://www.youtube.com/@motofit2',
                ],
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: 'MotoFit 2 Ahmedabad',
                        item: 'https://motofit2.in',
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: 'Ahmedabad Bike Parts Store',
                        item: 'https://motofit2.in/parts',
                    },
                ],
            },
            {
                '@type': 'FAQPage',
                mainEntity: AHMEDABAD_PARTS_FAQS.map((item) => ({
                    '@type': 'Question',
                    name: item.question,
                    acceptedAnswer: {
                        '@type': 'Answer',
                        text: item.answer,
                    },
                })),
            },
        ],
    };

    return (
        <>
            <script
                id="schema-parts-ahmedabad"
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }}
            />
            <PartsStoreClient />
        </>
    );
}
