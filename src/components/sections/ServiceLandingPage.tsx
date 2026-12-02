'use client';

import { Badge } from '@/components/ui/graphics/Badge';
import { GlassButton } from '@/components/ui/buttons/GlassButton';
import { useBooking } from '@/context/BookingContext';
import { motion } from 'framer-motion';
import { COMPANY_DETAILS } from '@/config/company';
import {
    CheckCircle2, ArrowLeft, MessageCircle, Phone,
    MapPin, ChevronRight, ShieldCheck, Star
} from 'lucide-react';
import Link from 'next/link';

export interface ServiceSection {
    title: string;
    items: string[];
    highlight?: boolean;
}

export interface ServicePageConfig {
    badge: string;
    heroTitle: string;
    heroAccent: string;
    heroSubtitle: string;
    heroDescription: string;
    ctaPrimary: string;
    ctaSecondary: string;
    sections: ServiceSection[];
    insuranceNote?: {
        title: string;
        items: string[];
    };
    trustPoints?: string[];
    bikesWeService?: string[];
    bottomCta: string;
    aioSummary: string;
}

const internalLinks = [
    { label: 'Spare Parts', href: '/parts' },
    { label: 'Performance Upgrades', href: '/motorcycle-performance-upgrades-ahmedabad' },
    { label: 'Accident Repair', href: '/accidental-bike-repair-ahmedabad' },
    { label: 'Custom Builds', href: '/custom-bike-modification-ahmedabad' },
    { label: 'Tyres', href: '/bike-tyre-replacement-ahmedabad' },
    { label: 'Engine Oil', href: '/engine-oil-change-ahmedabad' },
    { label: 'All Services', href: '/services' },
];

export default function ServiceLandingPage({ config }: { config: ServicePageConfig }) {
    const { openBooking } = useBooking();

    return (
        <main id="main-content" className="min-h-screen bg-[#050505] pt-24 pb-20 relative overflow-hidden">
            <div className="container mx-auto px-4 md:px-8 relative z-10">
                {/* Hero */}
                <div className="mb-12 md:mb-16">
                    <Link
                        href="/services"
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-[#ff5e1a] transition-colors mb-8 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] rounded px-1"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="font-mono text-xs uppercase tracking-wider">All Services</span>
                    </Link>

                    <div className="max-w-4xl">
                        <Badge variant="orange" className="mb-5">{config.badge}</Badge>
                        <h1 className="text-4xl md:text-6xl font-bold text-white uppercase leading-none mb-5">
                            {config.heroTitle} <span className="text-[#ff5e1a]">{config.heroAccent}</span>
                        </h1>
                        <p className="text-lg md:text-xl text-gray-300 max-w-2xl mb-3">
                            {config.heroSubtitle}
                        </p>
                        <p className="text-sm text-gray-400 mb-8 inline-flex items-center gap-2">
                            <MapPin size={15} className="text-[#ff5e1a] shrink-0" />
                            <span>{config.heroDescription}</span>
                        </p>

                        <div className="flex flex-wrap gap-4">
                            <GlassButton variant="orange" onClick={() => openBooking(config.ctaPrimary)}>
                                <MessageCircle size={18} />
                                <span>{config.ctaPrimary}</span>
                            </GlassButton>
                            <GlassButton variant="industrial" onClick={() => openBooking(config.ctaSecondary)}>
                                <Phone size={18} />
                                <span>{config.ctaSecondary}</span>
                            </GlassButton>
                        </div>
                    </div>
                </div>

                {/* Service Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14 md:mb-16">
                    {config.sections.map((section, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.06 }}
                            className={`bg-[#0a0a0a] border rounded-2xl p-6 md:p-8 ${
                                section.highlight ? 'border-[#ff5e1a]/50' : 'border-[#262626]'
                            }`}
                        >
                            <h2 className="text-xl md:text-2xl font-bold text-white uppercase mb-5">{section.title}</h2>
                            <ul className="space-y-3">
                                {section.items.map((item, j) => (
                                    <li key={j} className="flex items-start gap-3 text-gray-300 text-sm">
                                        <CheckCircle2 size={16} className="text-[#ff5e1a] shrink-0 mt-0.5" />
                                        <span className="leading-snug">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                {/* Insurance Note */}
                {config.insuranceNote && (
                    <section className="mb-16 bg-[#0d0d0d] rounded-2xl border border-[#2a2a2a] p-8 md:p-10">
                        <div className="flex items-center gap-3 mb-5">
                            <ShieldCheck className="text-[#ff5e1a]" size={24} />
                            <h2 className="text-2xl font-bold text-white uppercase">{config.insuranceNote.title}</h2>
                        </div>
                        <p className="text-gray-400 mb-5 text-sm">
                            We <strong className="text-white">do not process cashless insurance claims</strong> directly, but we provide complete technical documentation:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {config.insuranceNote.items.map((item, i) => (
                                <div key={i} className="flex items-center gap-3 bg-[#070707] p-4 rounded-xl border border-[#222]">
                                    <CheckCircle2 className="text-[#ff5e1a] shrink-0" size={16} />
                                    <span className="text-gray-300 text-sm">{item}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Bikes We Service */}
                {config.bikesWeService && config.bikesWeService.length > 0 && (
                    <section className="mb-16">
                        <h2 className="text-2xl md:text-3xl font-bold text-white uppercase text-center mb-6">
                            Machines We <span className="text-[#ff5e1a]">Work On</span>
                        </h2>
                        <div className="flex flex-wrap justify-center gap-3">
                            {config.bikesWeService.map((bike, i) => (
                                <span key={i} className="px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-sm text-gray-300 font-mono">
                                    {bike}
                                </span>
                            ))}
                        </div>
                    </section>
                )}

                {/* Trust Points */}
                {config.trustPoints && (
                    <section className="mb-16 bg-[#0a0a0a] border border-[#262626] rounded-2xl p-8">
                        <h2 className="text-2xl font-bold text-white uppercase text-center mb-8">
                            Why Riders Choose <span className="text-[#ff5e1a]">MotoFit 2</span>
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {config.trustPoints.map((point, i) => (
                                <div key={i} className="flex items-center gap-3 text-gray-300">
                                    <Star className="text-[#ffcc00] shrink-0" size={16} />
                                    <span className="text-sm font-medium">{point}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Engineering Summary */}
                <section className="mb-16 bg-[#0a0a0a] border border-[#262626] rounded-2xl p-8 text-center">
                    <p className="text-xs font-mono text-[#ff5e1a] uppercase tracking-wider mb-3">Workshop Overview</p>
                    <p className="text-gray-300 text-sm md:text-base leading-relaxed max-w-3xl mx-auto">
                        {config.aioSummary}
                    </p>
                </section>

                {/* Internal Links */}
                <section className="mb-16">
                    <h3 className="text-xs font-mono text-gray-400 uppercase tracking-wider text-center mb-5">Explore Related Services</h3>
                    <div className="flex flex-wrap justify-center gap-2.5">
                        {internalLinks.map((link, i) => (
                            <Link
                                key={i}
                                href={link.href}
                                className="px-3.5 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-xs text-gray-300 font-mono hover:border-[#ff5e1a]/50 hover:text-white transition-colors inline-flex items-center gap-1.5"
                            >
                                <span>{link.label}</span>
                                <ChevronRight size={12} />
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Bottom CTA */}
                <div className="text-center space-y-6">
                    <h3 className="text-2xl md:text-3xl font-bold text-white uppercase">{config.bottomCta}</h3>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <GlassButton variant="orange" size="lg" onClick={() => openBooking(config.bottomCta)}>
                            <MessageCircle size={18} />
                            <span>{config.bottomCta}</span>
                        </GlassButton>
                        <a
                            href="https://wa.me/917259625881"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#121212] border border-[#333] text-white text-sm font-semibold hover:border-[#ff5e1a] transition-colors"
                        >
                            <span>WhatsApp Us</span>
                        </a>
                        <a
                            href={COMPANY_DETAILS.location.mapsLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#121212] border border-[#333] text-white text-sm font-semibold hover:border-[#ff5e1a] transition-colors"
                        >
                            <MapPin size={16} className="text-[#ff5e1a]" />
                            <span>Get Directions</span>
                        </a>
                    </div>
                    <p className="text-xs text-gray-500 font-mono">
                        Shop No 9, Kirtan Complex, Nigam Nagar, Chandkheda, Ahmedabad 382424
                    </p>
                </div>
            </div>
        </main>
    );
}
