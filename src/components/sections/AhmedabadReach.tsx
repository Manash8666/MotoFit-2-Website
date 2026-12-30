'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { MapPin, Navigation, Clock } from 'lucide-react';

const LANDMARK_RIDES = [
    {
        title: 'Chandkheda HQ Corridor',
        subtitle: 'Metro Night Test Run · Kirtan Complex Base',
        image: '/images/reels/ahmedabad-chandkheda-metro.jpg',
    },
    {
        title: 'Motera Stadium Blvd',
        subtitle: '2.5 km from Workshop · Pickup Hub',
        image: '/images/reels/ahmedabad-motera-front.jpg',
    },
    {
        title: 'Sabarmati & Atal Bridge',
        subtitle: 'Riverfront Dawn & Night Builds',
        image: '/images/reels/ahmedabad-riverfront-rainbow.jpg',
    },
    {
        title: 'CG Road & Old City',
        subtitle: 'Daily Rider Service & Parts Courier Zone',
        image: '/images/reels/ahmedabad-cg-road-night.jpg',
    },
];

const AREAS = [
    { name: 'Chandkheda (HQ)', dist: 'Base Hub', active: true },
    { name: 'New CG Road', dist: '0.5 km', active: true },
    { name: 'Motera', dist: '2.5 km', active: true },
    { name: 'Sabarmati', dist: '4.5 km', active: true },
    { name: 'Gota', dist: '6.5 km', active: true },
    { name: 'Naranpura', dist: '8.5 km', active: true },
    { name: 'SG Highway', dist: '9.5 km', active: true },
    { name: 'Naroda', dist: '11 km', active: true },
    { name: 'Vastrapur', dist: '11 km', active: true },
    { name: 'Gandhinagar', dist: '12 km', active: true },
    { name: 'Thaltej', dist: '12 km', active: true },
    { name: 'Satellite', dist: '13 km', active: true },
];

export default function AhmedabadReach() {
    return (
        <section className="relative py-20 md:py-24 bg-[#050505] overflow-hidden border-t border-[#1a1a1a]">
            <div className="container mx-auto px-4 md:px-8 relative z-10">
                <motion.div
                    className="text-center mb-12"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                >
                    <div className="inline-flex items-center gap-2 bg-[#ff5e1a]/10 border border-[#ff5e1a]/30 rounded-lg px-3.5 py-1.5 mb-4">
                        <Navigation size={14} className="text-[#ff5e1a]" />
                        <span className="text-xs font-mono text-[#ff5e1a]">
                            Serving Ahmedabad &amp; Gandhinagar
                        </span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold uppercase text-white tracking-tight mb-4">
                        The <span className="text-[#ff5e1a]">Ahmedabad</span> Network
                    </h2>
                    <p className="text-gray-400 max-w-xl mx-auto text-sm md:text-base">
                        From daily commuters in Chandkheda to superbikes across SG Highway, riders bring their machines to Shop No 9 for diagnostics, engine rebuilds, and dyno calibration.
                    </p>
                </motion.div>

                <div className="relative max-w-5xl mx-auto">
                    {/* Central Hub */}
                    <div className="flex flex-col items-center mb-10">
                        <div className="w-16 h-16 rounded-full bg-[#ff5e1a]/15 border border-[#ff5e1a] flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-[#ff5e1a] flex items-center justify-center">
                                <MapPin size={20} className="text-black" />
                            </div>
                        </div>
                        <div className="mt-3 text-center">
                            <p className="text-white font-bold text-sm">MotoFit 2 Workshop</p>
                            <p className="text-[#ff5e1a] text-xs font-mono">
                                Shop No 9, Kirtan Complex, Nigam Nagar, Chandkheda
                            </p>
                        </div>
                    </div>

                    {/* Area Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {AREAS.map((area) => (
                            <div
                                key={area.name}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl border bg-[#0a0a0a] border-[#222] hover:border-[#ff5e1a]/45 transition-colors"
                            >
                                <MapPin size={14} className="text-[#ff5e1a] shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-white truncate">
                                        {area.name}
                                    </p>
                                    <p className="text-[11px] font-mono text-gray-400 tabular-nums">
                                        {area.dist}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Service Radius Summary */}
                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border border-[#1f1f1f] rounded-2xl p-6 bg-[#0a0a0a]">
                        <div className="text-center">
                            <div className="flex justify-center mb-2">
                                <Navigation size={18} className="text-[#ff5e1a]" />
                            </div>
                            <p className="text-xl font-bold text-white tabular-nums">15 km</p>
                            <p className="text-xs font-mono text-gray-400 mt-1">Doorstep Pickup Zone</p>
                        </div>
                        <div className="text-center">
                            <div className="flex justify-center mb-2">
                                <MapPin size={18} className="text-[#00d1ff]" />
                            </div>
                            <p className="text-xl font-bold text-white">Chandkheda HQ</p>
                            <p className="text-xs font-mono text-gray-400 mt-1">New CG Road, Ahmedabad</p>
                        </div>
                        <div className="text-center">
                            <div className="flex justify-center mb-2">
                                <Clock size={18} className="text-[#22c55e]" />
                            </div>
                            <p className="text-xl font-bold text-white">Open Sundays</p>
                            <p className="text-xs font-mono text-gray-400 mt-1">Closed Wednesdays</p>
                        </div>
                    </div>

                    {/* Ahmedabad Rider Runs Visual Strip */}
                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {LANDMARK_RIDES.map((spot) => (
                            <div
                                key={spot.title}
                                className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#222] bg-[#0a0a0a] hover:border-[#ff5e1a]/50 transition-colors"
                            >
                                <Image
                                    src={spot.image}
                                    alt={`${spot.title} — MotoFit 2 Ahmedabad Service Network`}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                                <div className="absolute bottom-3 left-3.5 right-3.5">
                                    <p className="text-xs font-bold text-white uppercase tracking-wide">{spot.title}</p>
                                    <p className="text-[11px] font-mono text-[#ff5e1a] truncate">{spot.subtitle}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
