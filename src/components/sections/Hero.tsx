'use client';

import { useState, useEffect } from 'react';
import { IndustrialButton, GlassButton } from '@/components/ui/buttons/GlassButton';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, ArrowRight, ChevronDown } from 'lucide-react';
import { useLenis } from '@/components/LenisWrapper';
import InstagramPortal3D from '../interactive/InstagramPortal3D';
import { useBooking } from '@/context/BookingContext';

const HERO_IMAGES = [
    'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1626847037657-fd3622613ce3?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1600705722908-bab1e61c0b4d?q=80&w=2069&auto=format&fit=crop',
];

const CAPTIONS = [
    'Precision Engine Rebuilds — Chandkheda, Ahmedabad',
    'OBD-2 Diagnostics & Dyno Calibration',
    'Daily Commuters, Royal Enfield & Superbikes',
];

export default function Hero() {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const lenis = useLenis();
    const { openBooking } = useBooking();

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    const scrollToNext = () => {
        if (lenis) {
            lenis.scrollTo('#services', { duration: 1.2 });
        } else {
            window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
        }
    };

    return (
        <div className="relative min-h-[100dvh] w-full bg-[#050505] overflow-hidden flex flex-col justify-between">
            {/* Background Motorcycle Scene */}
            <div className="absolute inset-0 z-0">
                <AnimatePresence mode="popLayout">
                    <motion.div
                        key={currentImageIndex}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.45 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                        className="absolute inset-0"
                    >
                        <Image
                            src={HERO_IMAGES[currentImageIndex]}
                            alt="MotoFit 2 motorcycle workshop Chandkheda"
                            fill
                            priority
                            className="object-cover object-center"
                            sizes="100vw"
                        />
                        <div className="absolute inset-0 bg-black/60" />
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Calm Scrim & Bottom Fade */}
            <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#050505]/90 via-[#050505]/60 to-[#050505]" />

            {/* Foreground Content */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-28 pb-8 px-4 md:px-8">
                <div className="max-w-4xl mx-auto text-center space-y-6 my-auto">
                    <div className="inline-flex items-center gap-2 border border-[#ff5e1a]/50 bg-[#0d0d0d]/85 px-4 py-1.5 rounded-lg">
                        <span className="text-xs sm:text-sm text-white font-semibold tracking-wide">
                            Better Than Your Brand&apos;s Service
                        </span>
                    </div>

                    <h1
                        className="text-[clamp(2.5rem,7.5vw,5.75rem)] font-bold uppercase leading-[0.95] tracking-wide select-none text-white"
                        style={{ fontFamily: 'var(--font-display), system-ui, sans-serif' }}
                    >
                        MOTOFIT <span className="text-[#00d1ff]">2</span>
                    </h1>

                    <p className="text-[#c0c0c0] text-sm md:text-base font-mono">
                        {CAPTIONS[currentImageIndex]}
                    </p>

                    <div className="pt-2 flex flex-col items-center gap-5">
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <IndustrialButton
                                size="lg"
                                onClick={() => openBooking('General Service')}
                                icon={<ArrowRight className="w-4 h-4" />}
                            >
                                Book Your Service
                            </IndustrialButton>
                            <GlassButton
                                size="lg"
                                variant="industrial"
                                onClick={() => window.dispatchEvent(new CustomEvent('open-mansi-chat'))}
                            >
                                Ask Mansi
                            </GlassButton>
                        </div>

                        <div className="bg-[#111111]/90 border border-[#ff5e1a]/35 px-4 py-2.5 rounded-lg inline-flex items-center gap-2.5 max-w-md">
                            <ShieldCheck className="w-4 h-4 text-[#ff5e1a] shrink-0" />
                            <span className="text-xs sm:text-sm font-medium text-[#e5e5e5] text-left">
                                Ahmedabad&apos;s only garage with a <span className="text-[#ff5e1a] font-semibold">1-Year Engine Warranty</span>
                            </span>
                        </div>

                        <InstagramPortal3D />
                    </div>
                </div>
            </div>

            {/* Quiet Scroll Control */}
            <div className="relative z-10 pb-6 flex justify-center">
                <button
                    type="button"
                    onClick={scrollToNext}
                    className="inline-flex flex-col items-center gap-1 text-[#a0a0a0] hover:text-white transition-colors px-3 py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                    aria-label="Scroll to services section"
                >
                    <span className="text-xs font-mono">Explore</span>
                    <ChevronDown size={16} className="text-[#ff5e1a]" />
                </button>
            </div>
        </div>
    );
}
