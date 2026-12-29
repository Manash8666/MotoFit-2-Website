import sansPartsData from '@/data/sans-parts.json';

export type DepartmentId =
    | 'Exhausts & Headers'
    | 'Crash Guards & Armor'
    | 'Lighting & Electricals'
    | 'Seats, Controls & Covers'
    | 'Touring & Luggage'
    | 'Cockpit, Mounts & Tech'
    | 'Body, Windshields & Styling'
    | 'Wheels, Tyres & Stands'
    | 'Combos, Performance & Gear';

export interface PartCatalogItem {
    id: number;
    brand?: string;
    name: string;
    dept: DepartmentId;
    type: string;
    subTypes: string[];
    brands: string[];
    fitment: string[];
    basePrice?: number;
    mrp: number;
    price: number;
    discountPercent?: number;
    sku: string;
}

export interface DepartmentMeta {
    id: DepartmentId;
    shortLabel: string;
    description: string;
    accentHex: string;
    bannerImage: string;
    installNote: string;
}

export const DEPARTMENTS: DepartmentMeta[] = [
    {
        id: 'Exhausts & Headers',
        shortLabel: 'Exhausts & Headers',
        description: 'MotoFit 2 slip-ons, full systems, free-flow C/L-bend pipes, DB killers & ceramic wool silencers.',
        accentHex: '#ff5e1a',
        bannerImage: '/images/parts-ai/exhaust-silencer.jpg',
        installNote: 'Installed at MotoFit 2 Kirtan Complex Shop No 9 with gasket leak checks and AFR plug inspection.',
    },
    {
        id: 'Crash Guards & Armor',
        shortLabel: 'Crash Guards & Armor',
        description: 'MotoFit 2 slider crash guards, sump bash plates, radiator grills, headlight grills & caliper armor.',
        accentHex: '#22c55e',
        bannerImage: '/images/parts-ai/crash-guard-sliders.jpg',
        installNote: 'Mounted to OEM chassis points using thread-locker and calibrated torque.',
    },
    {
        id: 'Lighting & Electricals',
        shortLabel: 'Lighting & Electricals',
        description: 'MotoFit 2 projector headlights, dual-color fog pods, harnesses, hazard modules & horns.',
        accentHex: '#00d1ff',
        bannerImage: '/images/parts-ai/led-fog-lights.jpg',
        installNote: 'Wired with waterproof relays and zero factory-harness slicing.',
    },
    {
        id: 'Seats, Controls & Covers',
        shortLabel: 'Seats, Bars & Controls',
        description: 'MotoFit 2 quilted seats, pillion backrests, handlebars, risers, footrests, levers & oil covers.',
        accentHex: '#f59e0b',
        bannerImage: '/images/parts-ai/touring-seat-bobber.jpg',
        installNote: 'Ergonomically fitted to rider reach and highway posture.',
    },
    {
        id: 'Touring & Luggage',
        shortLabel: 'Touring & Luggage',
        description: 'MotoFit 2 aluminum top boxes, saddle stays, magnetic tank bags, rear carriers & jerry can mounts.',
        accentHex: '#38bdf8',
        bannerImage: '/images/parts-ai/top-rack-saddle-stay.jpg',
        installNote: 'Load-balanced subframe mounting ready for highway runs.',
    },
    {
        id: 'Cockpit, Mounts & Tech',
        shortLabel: 'Cockpit, Tech & Mirrors',
        description: 'MotoFit 2 anti-vibration phone mounts, fast chargers, CarPlay screens, intercoms & CNC mirrors.',
        accentHex: '#00d1ff',
        bannerImage: '/images/parts-ai/handlebar-risers-controls-v2.jpg',
        installNote: 'Cleanly routed to switched ignition power so batteries never drain.',
    },
    {
        id: 'Body, Windshields & Styling',
        shortLabel: 'Body, Visors & Tanks',
        description: 'MotoFit 2 custom petrol tanks, touring visors, tail tidies, winglets, mudguards & PPF.',
        accentHex: '#ff5e1a',
        bannerImage: '/images/gallery/cafe-racer.png',
        installNote: 'Precision aligned panel fitment & clean trim finishing.',
    },
    {
        id: 'Wheels, Tyres & Stands',
        shortLabel: 'Wheels, Tyres & Stands',
        description: 'MotoFit 2 multi-spoke alloy wheels, radial tyres, paddock stands, center stands & disc locks.',
        accentHex: '#eab308',
        bannerImage: '/images/parts/pirelli_tyre.jpg',
        installNote: 'Static wheel balancing, tubeless valve checks & laser alignment.',
    },
    {
        id: 'Combos, Performance & Gear',
        shortLabel: 'Combos, Filters & Gear',
        description: 'MotoFit 2 full build combos, hyper-flow air filters, Rolon chain kits, helmets, gloves & gear.',
        accentHex: '#ec4899',
        bannerImage: '/images/parts/motul_oil.jpg',
        installNote: 'Backed by uniform 10% MRP discount & tracked sourcing.',
    },
];

export const PARTS_CATALOG: PartCatalogItem[] = sansPartsData as PartCatalogItem[];

export const ORDERED_BRANDS = [
    'Royal Enfield',
    'Jawa',
    'Yezdi',
    'Honda',
    'Yamaha',
    'Hero',
    'Harley Davidson',
    'Triumph',
    'Bajaj',
    'TVS',
    'Suzuki',
    'KTM',
    'Kawasaki',
    'BMW',
    'BSA',
    'Ather',
    'Universal',
];

export const AHMEDABAD_PARTS_AREAS = [
    'Chandkheda',
    'Motera',
    'New CG Road',
    'Sabarmati',
    'Ranip',
    'Gota',
    'Sola',
    'SG Highway',
    'Vastrapur',
    'Bodakdev',
    'Prahlad Nagar',
    'Satellite',
    'Thaltej',
    'Navrangpura',
    'Maninagar',
    'Naranpura',
];

export const AHMEDABAD_PARTS_FAQS = [
    {
        question: 'How do collection, Ahmedabad courier, and payment terms work on MotoFit 2 Parts?',
        answer: 'All orders carry a uniform 10% discount on revised MRP and have a minimum waiting period of 10–15 days. You can collect orders in person from MotoFit 2, Shop No 9, Kirtan Complex, Chandkheda with PostPaid payment, or opt for Courier anywhere in Ahmedabad with Pre-Paid payment.',
    },
    {
        question: 'How can I track my MotoFit 2 Parts order or courier shipment?',
        answer: 'When you place an order in the Order Bag on motofit2.in/parts, you immediately receive an Order Tracking ID (MF2-...). Use the Track Shipment button at the top of the Parts Store to follow sourcing, Kirtan Complex readiness, or Ahmedabad courier dispatch & AWB status.',
    },
    {
        question: 'Does the MotoFit 2 Parts Store ship outside Ahmedabad?',
        answer: 'No. The MotoFit 2 Parts Store operates exclusively inside Ahmedabad, Gujarat — via In-Person Collection at Kirtan Complex Shop No 9 (PostPaid) or Pre-Paid local courier anywhere in Ahmedabad.',
    },
    {
        question: 'Which motorcycles and Ahmedabad areas are covered by MotoFit 2 Parts Store?',
        answer: 'We carry 1,554+ parts for Royal Enfield, Jawa, Yezdi, Yamaha, Honda, KTM, Hero, TVS, Bajaj, Suzuki, Harley X440, Triumph, and scooters, deliverable anywhere in Ahmedabad (Chandkheda, Motera, New CG Road, Sabarmati, Gota, SG Highway, Vastrapur, Bodakdev, Prahlad Nagar, Maninagar & nearby zones).',
    },
];

export function formatINR(price: number): string {
    if (!price || price <= 0) return 'Price on Request';
    const hasFraction = Math.abs(price - Math.round(price)) > 0.001;
    return `₹${price.toLocaleString('en-IN', {
        minimumFractionDigits: hasFraction ? 2 : 0,
        maximumFractionDigits: hasFraction ? 2 : 0,
    })}`;
}

export function getDepartmentMeta(deptId: string): DepartmentMeta {
    return DEPARTMENTS.find((d) => d.id === deptId) ?? DEPARTMENTS[DEPARTMENTS.length - 1];
}

/**
 * Resolves the highest-specificity studio product photo for any item's Product Type.
 */
export function getPartImage(part: PartCatalogItem): string {
    const t = part.type;
    switch (t) {
        case 'Exhaust / Silencer':
        case 'Valve Tronic':
            return '/images/parts-ai/exhaust-silencer.jpg';

        case 'Header & Bend Pipe':
            return '/images/parts-ai/header-bend-pipe.jpg';

        case 'Crash Guard / Leg Guard':
        case 'Frame / Fork Slider':
        case 'Hand Guard':
        case 'Lever Guard':
            return '/images/parts-ai/crash-guard-sliders.jpg';

        case 'Bash Plate / Sump Guard':
        case 'Radiator Grill / Guard':
        case 'Headlight Grill':
        case 'Brake / Caliper & Fluid Guard':
            return '/images/parts-ai/bash-plate-sump.jpg';

        case 'LED Fog / Auxiliary Light':
            return '/images/parts-ai/led-fog-lights.jpg';

        case 'Headlight':
            return '/images/parts-ai/led-headlight.jpg';

        case 'Indicator':
        case 'Tail Light':
            return '/images/parts-ai/led-indicators-tail.jpg';

        case 'Hazard / Electrical Module':
        case 'Horn':
        case 'Wiring / Switch Accessory':
        case 'Electronics / Navigation':
            return '/images/parts-ai/electrical-horn-flasher.jpg';

        case 'Seat & Seat Cover':
        case 'Backrest':
            return '/images/parts-ai/touring-seat-bobber.jpg';

        case 'Handlebar':
        case 'Handlebar Riser':
        case 'Handlebar / Riser':
        case 'Handle Grip':
        case 'Mirror':
            return '/images/parts-ai/handlebar-risers-controls.jpg';

        case 'Mobile Holder':
        case 'Mounts & Chargers':
        case 'Mounts & Clamps':
        case 'Helmet Bluetooth':
        case 'Motorcycle Speaker':
            return '/images/parts-ai/handlebar-risers-controls-v2.jpg';

        case 'Footrest':
        case 'Clutch & Brake Levers':
        case 'Rear Oil & Topper Cover':
        case 'Topper Cover':
        case 'Key Cover':
            return '/images/parts-ai/footrest-levers-covers.jpg';

        case 'Top Rack / Carrier':
        case 'Saddle Stay':
        case 'Luggage Carrier':
        case 'Paddock Stand':
        case 'Center / Side Stand':
        case 'Number Plate Stand':
        case 'Tail Tidy':
            return '/images/parts-ai/top-rack-saddle-stay.jpg';

        case 'Top Box':
        case 'Saddle Bags':
        case 'Tank Bags':
        case 'Bags / Luggage':
        case 'Jerry Can':
        case 'Bottle Holder':
        case 'Body Cover':
            return '/images/genres/touring.jpg';

        case 'Custom Tank / Cover':
        case 'Windshield / Visor':
        case 'Fairing / Body Panel':
        case 'Mud Guard / Fender':
        case 'Tron Kit':
        case 'Wind Deflector':
        case 'Winglet':
        case 'Sticker / PPF / Lamination':
        case 'Tank Pads & Straps':
        case 'Flag Rod / Antenna':
        case 'Disc Cover':
            return '/images/gallery/cafe-racer.png';

        case 'Alloy Wheel':
        case 'Motorcycle Tyre':
        case 'Bike Lock':
        case 'Tyre Inflator':
        case 'Puncture / Tire Repair Kit':
            return '/images/parts/pirelli_tyre.jpg';

        case 'Accessory Combo':
        case 'Riding Gloves':
        case 'Helmet':
        case 'Riding Gear':
        case 'Riding Shoes':
        case 'Riding Mask':
        case 'Maintenance & Care':
        case 'Performance / Air Filter':
        case 'Motorcycle Accessory / Spare Part':
        default:
            return getDepartmentMeta(part.dept).bannerImage;
    }
}
