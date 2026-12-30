'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/graphics/Badge';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, Play, Camera } from 'lucide-react';
import { GlassButton } from '@/components/ui/buttons/GlassButton';

type Category = 'All' | 'Superbike Suite' | 'Royal Enfield Transformations' | 'Performance Lab' | 'The Details' | 'Ahmedabad Rides';

const galleryItems = [
    {
        id: '1',
        name: 'Royal Enfield Interceptor 650',
        image: '/images/gallery/re-interceptor.png',
        category: 'Royal Enfield Transformations',
        description: 'Full engine rebuild with valve clearance and crankshaft balancing.',
    },
    {
        id: '2',
        name: 'Kawasaki Ninja H2',
        image: '/images/gallery/ninja-h2.png',
        category: 'Superbike Suite',
        description: 'Dyno tuning session — 210 HP verified at the rear wheel.',
    },
    {
        id: '3',
        name: 'Custom Cafe Racer',
        image: '/images/gallery/cafe-racer.png',
        category: 'Royal Enfield Transformations',
        description: 'Ground-up cafe racer build on a vintage frame.',
    },
    {
        id: '4',
        name: 'Triumph Street Triple RS',
        image: '/images/gallery/triumph-street.png',
        category: 'Performance Lab',
        description: 'ECU remap and Akrapovic full system calibration (+18 HP gain).',
    },
    {
        id: '5',
        name: 'KTM Duke 390',
        image: '/images/gallery/ktm-duke.png',
        category: 'Performance Lab',
        description: 'Post-crash chassis alignment and engine overhaul.',
    },
    {
        id: '6',
        name: 'Ducati Scrambler 800',
        image: '/images/gallery/ducati-scrambler.png',
        category: 'Superbike Suite',
        description: 'Scrambler conversion with high-mount exhaust and custom flat seat.',
    },
    {
        id: '7',
        name: 'Bajaj Pulsar NS 200 — Bore Up Build',
        image: '/images/gallery/pulsar-engine.png',
        category: 'Performance Lab',
        description: '200cc to 235cc big-bore kit installation and timing tuning.',
    },
    {
        id: '8',
        name: 'Carbon Fiber Detailing',
        image: '/images/gallery/carbon-fiber.png',
        category: 'The Details',
        description: 'Close-up of custom carbon fiber bodywork layups.',
    },
    {
        id: '9',
        name: 'Superbike Lift Diagnostic Suite',
        image: '/images/hero/superbike-silhouette-lift.jpg',
        category: 'Superbike Suite',
        description: 'Paddock-mounted superbike prepped for torque-spec assembly and ECU tuning.',
    },
    {
        id: '10',
        name: 'Akrapovic Carbon & Titanium Slip-On',
        image: '/images/parts-ai/exhaust-akrapovic.jpg',
        category: 'Performance Lab',
        description: 'Bench-inspected titanium flow slip-on system ready for AFR calibration.',
    },
    {
        id: '11',
        name: 'Red Rooster & Twin SS Silencer Setup',
        image: '/images/parts-ai/exhaust-red-rooster.jpg',
        category: 'Performance Lab',
        description: 'DB-killer compliant performance exhaust builds tailored for Royal Enfield.',
    },
    {
        id: '12',
        name: 'Twin Stainless Tapered Silencers',
        image: '/images/parts-ai/exhaust-twin-ss.jpg',
        category: 'Performance Lab',
        description: 'Brushed 304 stainless twin silencers crafted for Interceptor & GT 650.',
    },
    {
        id: '13',
        name: 'Arrow Race-Tech Slip-On Flow System',
        image: '/images/parts-ai/exhaust-arrow.jpg',
        category: 'Performance Lab',
        description: 'Lightweight race canister with carbon end-cap for track & highway tuning.',
    },
    {
        id: '14',
        name: 'Heritage Wing Emblem Chrome & Black Tank',
        image: '/images/parts-ai/tank-wing-emblem.jpg',
        category: 'Royal Enfield Transformations',
        description: 'Hand-striped gloss black & mirror-chrome fuel tank with gold crest emblem.',
    },
    {
        id: '15',
        name: 'Brushed Alloy Cafe Racer Fuel Tank',
        image: '/images/parts-ai/tank-cafe-alu.jpg',
        category: 'Royal Enfield Transformations',
        description: 'Knee-indented raw alloy cafe racer tank with Monza flip-up filler cap.',
    },
    {
        id: '16',
        name: 'Olive & Chrome Knee-Pad Vintage Tank',
        image: '/images/parts-ai/tank-olive-chrome.jpg',
        category: 'Royal Enfield Transformations',
        description: 'Custom military matte olive tank featuring classic chrome knee panels.',
    },
    {
        id: '17',
        name: 'Touring Rack Dual-Cap Pinstripe Tank',
        image: '/images/parts-ai/tank-dual-cap-rack.jpg',
        category: 'The Details',
        description: 'Custom top-rack equipped fuel tank with twin brass knurled breather caps.',
    },
    {
        id: '18',
        name: 'CNC Handlebar Risers & Link Hardware',
        image: '/images/parts-ai/risers-silver.jpg',
        category: 'The Details',
        description: 'Precision CNC machined billet alloy pullback risers & chassis link arms.',
    },
    {
        id: '19',
        name: 'MotoFit 2 Armored Riding Gloves & PPF Film',
        image: '/images/parts-ai/riding-gloves.jpg',
        category: 'The Details',
        description: 'Reinforced knuckle-armor touring gloves stocked in our Chandkheda gear bay.',
    },
    {
        id: '20',
        name: 'Chandkheda Metro Night Run — Yellow GT Build',
        image: '/images/reels/ahmedabad-chandkheda-metro.jpg',
        category: 'Ahmedabad Rides',
        description: 'Mansi out on a night road check with our yellow Royal Enfield MotoFit 2 build.',
    },
    {
        id: '21',
        name: 'Atal Bridge & Sabarmati Riverfront Twilight',
        image: '/images/reels/ahmedabad-atal-bridge-night.jpg',
        category: 'Ahmedabad Rides',
        description: 'Post-service shakedown ride along Sabarmati Riverfront Promenade, Ahmedabad.',
    },
    {
        id: '22',
        name: 'Narendra Modi Stadium Motera Night Shakedown',
        image: '/images/reels/ahmedabad-motera-stadium.jpg',
        category: 'Ahmedabad Rides',
        description: '2.5 km from Shop No 9 — Motera midnight test run after full valve & carb sync.',
    },
    {
        id: '23',
        name: 'Teen Darwaza Heritage Gate & Manek Chowk',
        image: '/images/reels/ahmedabad-teen-darwaza.jpg',
        category: 'Ahmedabad Rides',
        description: 'Classic British-era twin-shock thumper cruising through old Ahmedabad.',
    },
    {
        id: '24',
        name: 'Kankaria Lakefront & Sabarmati Sunrise',
        image: '/images/reels/ahmedabad-kankaria-night.jpg',
        category: 'Ahmedabad Rides',
        description: 'Weekend rider community run across Kankaria Lakefront Loop, Ahmedabad.',
    },
];

const categories: Category[] = ['All', 'Superbike Suite', 'Royal Enfield Transformations', 'Performance Lab', 'The Details', 'Ahmedabad Rides'];

export default function GalleryPage() {
    const [activeCategory, setActiveCategory] = useState<Category>('All');

    const filteredItems = activeCategory === 'All'
        ? galleryItems
        : galleryItems.filter(item => item.category === activeCategory);

    return (
        <main id="main-content" className="min-h-screen bg-[#050505] pt-24 pb-12 relative overflow-hidden">
            {/* Background Texture */}
            <div className="absolute inset-0 opacity-10 bg-[url('/textures/carbon-fibre.png')] pointer-events-none" />

            <div className="container mx-auto px-4 md:px-8 relative z-10">
                {/* 1. Header: Authority & Action */}
                <div className="mb-16 text-center">
                    <a href="/" className="text-[#ff5e1a] font-bold uppercase tracking-widest mb-4 block text-sm hover:underline">← Back to Home</a>
                    <h1 className="text-5xl md:text-7xl font-black text-white uppercase mb-6 italic tracking-tighter">
                        The Wall of <span className="text-[#ff5e1a]">Roar</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl max-w-3xl mx-auto mb-8 font-light">
                        From the Lab to the Road. Witness the precision of Ahmedabad’s #1 bike customization hub. Every photo here is a machine we’ve perfected.
                    </p>
                    <GlassButton variant="orange" className="mx-auto" onClick={() => window.location.href = "tel:+917259625881"} icon={<Camera size={16} />} iconPosition="left">
                        Want your bike featured? Book a Service
                    </GlassButton>
                </div>

                {/* 2. Featured Project: "The Beast of Chandkheda" */}
                <section className="mb-20">
                    <div className="relative rounded-2xl overflow-hidden border border-[#333] bg-[#0a0a0a] group">
                        <div className="grid md:grid-cols-2 gap-0">
                            <div className="relative h-[400px] md:h-auto overflow-hidden">
                                <Image
                                    src="/images/gallery/re-interceptor.png"
                                    alt="Interceptor 650 Stealth Edition Ahmedabad"
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute top-4 left-4 bg-[#ff5e1a] text-black font-bold px-3 py-1 text-xs uppercase tracking-wider rounded">
                                    Hero Project of the Month
                                </div>
                            </div>
                            <div className="p-8 md:p-12 flex flex-col justify-center">
                                <h3 className="text-3xl font-black text-white uppercase mb-2">The Beast of Chandkheda</h3>
                                <p className="text-[#ff5e1a] font-mono mb-6">Interceptor 650 "Stealth Edition"</p>

                                <ul className="space-y-3 mb-8 text-gray-400">
                                    <li className="flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-[#ff5e1a] rounded-full"></span>
                                        Stage 2 ECU Remap (+15% Torque)
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-[#ff5e1a] rounded-full"></span>
                                        DNA Air Filter & Way2Speed Exhaust
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-[#ff5e1a] rounded-full"></span>
                                        Custom Matte Grey Wrap
                                    </li>
                                </ul>

                                <blockquote className="border-l-4 border-[#ff5e1a] pl-4 italic text-gray-300 font-serif">
                                    "MotoFit 2 changed how my bike feels. It's not a machine anymore; it's a monster."
                                    <footer className="text-[#ff5e1a] text-sm mt-2 not-italic font-sans font-bold">— Rahul S., Verified Customer</footer>
                                </blockquote>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Category Filters */}
                <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-12">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 md:px-6 md:py-2 rounded-full font-mono text-xs md:text-sm uppercase tracking-widest transition-all border ${activeCategory === cat
                                ? 'bg-[#ff5e1a] text-white border-[#ff5e1a]'
                                : 'bg-transparent text-gray-400 border-[#333] hover:border-[#ff5e1a]/50'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* 4. The Gallery Grid & Instagram Live Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">

                    {/* Real-Time Instagram Card (Always First/Distinct) */}
                    <div className="bg-gradient-to-br from-[#ff5e1a] to-[#ff8a3d] rounded-xl aspect-[4/3] flex flex-col items-center justify-center text-center p-8 relative overflow-hidden group cursor-pointer hover:shadow-[0_0_30px_rgba(255,94,26,0.3)] transition-all">
                        <div className="relative z-10">
                            <Instagram className="w-12 h-12 md:w-16 md:h-16 text-white mb-4 mx-auto" />
                            <h3 className="text-2xl md:text-3xl font-black uppercase text-white leading-tight mb-2">
                                Real-Time at<br />Shop No 9
                            </h3>
                            <p className="text-white/90 text-sm mb-6 max-w-[200px] mx-auto">
                                Grease, sparks, and science. Watch our daily grind to 10k.
                            </p>
                            <a
                                href="https://instagram.com/motofit_2"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-black text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-white hover:text-black transition-colors inline-block"
                            >
                                Follow @motofit_2
                            </a>
                        </div>
                        {/* Abstract Pattern overlay */}
                        <div className="absolute inset-0 opacity-10 bg-[url('/textures/carbon-fibre.png')]" />
                    </div>

                    <AnimatePresence mode="popLayout">
                        {filteredItems.map((item) => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3 }}
                                className="group relative bg-[#0a0a0a] border border-[#333] rounded-xl overflow-hidden hover:border-[#ff5e1a]/50 transition-colors aspect-[4/3]"
                            >
                                <Image
                                    src={item.image}
                                    alt={`${item.name} - ${item.description}`} // Improved Alt Text
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                                    <p className="text-[#ff5e1a] font-mono text-xs uppercase mb-1">{item.category}</p>
                                    <h3 className="text-lg font-bold text-white leading-tight">{item.name}</h3>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* 5. "Listen to the Precision" — Instagram Reel CTA */}
                <section className="py-12 border-t border-[#333]">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold uppercase tracking-widest text-white mb-2">Listen to the Precision</h2>
                        <p className="text-gray-500 text-sm">Don&apos;t just look. Hear the difference.</p>
                    </div>
                    <div className="max-w-4xl mx-auto aspect-video bg-[#111] rounded-xl flex items-center justify-center border border-[#333] group hover:border-[#ff5e1a]/50 transition-colors relative overflow-hidden">
                        {/* Background image — Ducati Panigale */}
                        <div className="absolute inset-0">
                            <Image
                                src="/images/hero/ducati-panigale.png"
                                alt="Ducati Panigale at MotoFit 2 Ahmedabad — Listen to the precision of a tuned superbike"
                                fill
                                className="object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-500"
                                sizes="(max-width: 768px) 100vw, 896px"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                        </div>

                        {/* CTA — links to Instagram */}
                        <a
                            href="https://instagram.com/motofit_2"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative z-10 flex flex-col items-center gap-4 group/play"
                            aria-label="Watch MotoFit 2 build reels on Instagram"
                        >
                            <div className="w-20 h-20 rounded-full bg-[#ff5e1a] flex items-center justify-center group-hover/play:scale-110 transition-transform duration-300 shadow-[0_0_40px_rgba(255,94,26,0.5)]">
                                <Play className="w-8 h-8 text-white ml-1" fill="currentColor" />
                            </div>
                            <div className="text-center">
                                <p className="text-white font-bold uppercase tracking-widest text-sm">Watch Our Build Reels</p>
                                <p className="text-[#ff5e1a] font-mono text-xs mt-1">@motofit_2 on Instagram</p>
                            </div>
                        </a>
                    </div>
                </section>

            </div>
        </main>
    );
}
