'use client';

import { ShieldCheck, PackageCheck, Star, Calculator, Camera, Wrench, Laptop, Thermometer } from 'lucide-react';
import React from 'react';

const tier1Badges = [
    {
        icon: ShieldCheck,
        title: '1-Year Engine Overhaul Warranty',
        sub: '1-Year guarantee on full engine overhauls and 8-month warranty on half-engine work.',
        color: 'text-[#ff5e1a]',
        bg: 'bg-[#ff5e1a]/10',
        border: 'border-[#ff5e1a]/25',
    },
    {
        icon: PackageCheck,
        title: '100% Genuine OEM Sourced',
        sub: 'Zero duplicate spares. We unbox original OEM boxes transparently.',
        color: 'text-[#ff5e1a]',
        bg: 'bg-[#ff5e1a]/10',
        border: 'border-[#ff5e1a]/25',
    },
    {
        icon: Star,
        title: '4.7★ Rated in Ahmedabad',
        sub: 'Verified 4.7-star rating across 162 Google reviews from local riders.',
        color: 'text-[#ff5e1a]',
        bg: 'bg-[#ff5e1a]/10',
        border: 'border-[#ff5e1a]/25',
    },
    {
        icon: Calculator,
        title: 'Itemized Job-Cards',
        sub: 'Every rupee mapped upfront with zero hidden coolant or workshop charges.',
        color: 'text-[#ff5e1a]',
        bg: 'bg-[#ff5e1a]/10',
        border: 'border-[#ff5e1a]/25',
    },
];

const tier2Badges = [
    {
        icon: Camera,
        title: 'Live WhatsApp Bay Updates',
        sub: 'Receive photo and video progress directly from the workshop lift.',
        color: 'text-[#00d1ff]',
        bg: 'bg-[#00d1ff]/10',
        border: 'border-[#00d1ff]/25',
    },
    {
        icon: Wrench,
        title: 'Micrometer-Level Tolerances',
        sub: 'Every fastener is torqued digitally to manufacturer Nm specifications.',
        color: 'text-[#00d1ff]',
        bg: 'bg-[#00d1ff]/10',
        border: 'border-[#00d1ff]/25',
    },
    {
        icon: Laptop,
        title: 'OBD-2 Dyno Diagnostics',
        sub: 'Real-time ECU and air-fuel ratio validation instead of guesswork.',
        color: 'text-[#00d1ff]',
        bg: 'bg-[#00d1ff]/10',
        border: 'border-[#00d1ff]/25',
    },
    {
        icon: Thermometer,
        title: '45°C Heat Conditioning',
        sub: 'Fluid viscosity and cooling setups tuned for Ahmedabad summer traffic.',
        color: 'text-[#00d1ff]',
        bg: 'bg-[#00d1ff]/10',
        border: 'border-[#00d1ff]/25',
    },
];

export default function GlobalTrustNetwork() {
    return (
        <section className="w-full bg-[#050505] border-t border-[#1a1a1a] py-20 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
                <div className="text-center mb-16">
                    <h2
                        className="text-3xl md:text-5xl tracking-wide text-white mb-4 uppercase font-bold"
                        style={{ fontFamily: 'var(--font-display)' }}
                    >
                        Better Than Authorized. <span className="text-[#ff5e1a]">Built on Proof.</span>
                    </h2>
                    <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
                        Why riders choose MotoFit 2 Chandkheda over assembly-line dealerships and roadside guesswork.
                    </p>
                </div>

                <div className="flex flex-col gap-12">
                    <div>
                        <div className="flex items-center gap-4 mb-6 max-w-4xl mx-auto">
                            <div className="h-px flex-grow bg-[#222]" />
                            <h3 className="text-[#ff5e1a] font-mono text-xs uppercase tracking-wider">Tier 1: Trust Foundations</h3>
                            <div className="h-px flex-grow bg-[#222]" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {tier1Badges.map((badge, i) => (
                                <div key={i} className={`p-6 rounded-xl border ${badge.border} bg-[#0a0a0a] flex flex-col items-center text-center`}>
                                    <div className={`p-3.5 rounded-xl ${badge.bg} ${badge.color} mb-4`}>
                                        <badge.icon size={24} strokeWidth={1.75} />
                                    </div>
                                    <h4 className="text-white font-bold text-sm mb-2">{badge.title}</h4>
                                    <p className="text-gray-400 text-xs leading-relaxed">{badge.sub}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-4 mb-6 max-w-4xl mx-auto">
                            <div className="h-px flex-grow bg-[#222]" />
                            <h3 className="text-[#00d1ff] font-mono text-xs uppercase tracking-wider">Tier 2: Workshop Engineering</h3>
                            <div className="h-px flex-grow bg-[#222]" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {tier2Badges.map((badge, i) => (
                                <div key={i} className={`p-6 rounded-xl border ${badge.border} bg-[#0a0a0a] flex flex-col items-center text-center`}>
                                    <div className={`p-3.5 rounded-xl ${badge.bg} ${badge.color} mb-4`}>
                                        <badge.icon size={24} strokeWidth={1.75} />
                                    </div>
                                    <h4 className="text-white font-bold text-sm mb-2">{badge.title}</h4>
                                    <p className="text-gray-400 text-xs leading-relaxed">{badge.sub}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
