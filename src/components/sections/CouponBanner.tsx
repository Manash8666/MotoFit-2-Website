'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, Star, Zap, ChevronRight, Info } from 'lucide-react';
import { useBooking } from '@/context/BookingContext';

export default function CouponBanner() {
    const { openBooking } = useBooking();
    const [showDetails, setShowDetails] = useState(false);

    return (
        <section className="relative py-16 md:py-20 bg-[#050505] border-t border-[#1a1a1a] overflow-hidden">
            <div className="container mx-auto px-4 md:px-8 relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 bg-[#22c55e]/10 border border-[#22c55e]/30 rounded-lg px-3.5 py-1.5 mb-4">
                        <Tag size={14} className="text-[#22c55e]" />
                        <span className="text-xs font-mono text-[#22c55e]">
                            Ahmedabad Rider Offer
                        </span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold uppercase text-white tracking-tight mb-3">
                        Book &amp; <span className="text-[#22c55e]">Save</span>
                    </h2>
                    <p className="text-gray-400 max-w-lg mx-auto text-sm md:text-base">
                        Book your service from our website or Instagram and unlock your rider discount at inspection.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {/* Card 1: Instant 5% Service Discount */}
                    <div className="relative rounded-2xl border border-[#22c55e]/30 bg-[#0a0f0c] p-7 flex flex-col">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="inline-flex items-center gap-1.5 bg-[#22c55e]/15 border border-[#22c55e]/35 rounded-lg px-3 py-1 text-xs font-mono text-[#22c55e]">
                                Active Code
                            </span>
                        </div>

                        <div className="mb-6">
                            <div className="text-5xl md:text-6xl font-bold text-[#22c55e] leading-none mb-2 tabular-nums">
                                5% Off
                            </div>
                            <p className="text-white font-semibold text-lg">
                                On Periodic Service &amp; Labor
                            </p>
                            <p className="text-gray-400 text-xs mt-1 font-mono">
                                Included automatically with web booking
                            </p>
                        </div>

                        <div className="flex items-center gap-3 bg-[#050505] border border-[#22c55e]/25 rounded-xl p-4 mb-5">
                            <div className="flex-1">
                                <p className="text-xs font-mono text-gray-400 mb-0.5">Coupon Code</p>
                                <p className="text-[#22c55e] font-mono font-bold tracking-wider text-sm">MOTOFIT-RIDER-5</p>
                            </div>
                            <Tag size={18} className="text-[#22c55e]/70" />
                        </div>

                        <button
                            type="button"
                            onClick={() => openBooking('General Service')}
                            className="mt-auto w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-black font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <Zap size={16} />
                            <span>Book Now &amp; Apply</span>
                            <ChevronRight size={16} />
                        </button>

                        <p className="text-[11px] text-gray-500 font-mono mt-3 text-center">
                            Confirmed by Akshat (+91 72596 25881) · Backup: Samael (+91 63596 35416)
                        </p>
                    </div>

                    {/* Card 2: Monthly Draw */}
                    <div className="relative rounded-2xl border border-[#ff5e1a]/30 bg-[#0d0907] p-7 flex flex-col">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="inline-flex items-center gap-1.5 bg-[#ff5e1a]/15 border border-[#ff5e1a]/35 rounded-lg px-3 py-1 text-xs font-mono text-[#ff5e1a]">
                                <Star size={12} fill="#ff5e1a" /> Monthly Draw
                            </span>
                        </div>

                        <div className="mb-6">
                            <div className="text-5xl md:text-6xl font-bold text-[#ff5e1a] leading-none mb-2 tabular-nums">
                                100%
                            </div>
                            <p className="text-white font-semibold text-lg">
                                Complimentary Service + Engine Oil
                            </p>
                            <p className="text-gray-400 text-xs mt-1 font-mono">
                                5 riders selected every cycle
                            </p>
                        </div>

                        <div className="space-y-2 mb-5">
                            {[
                                { label: 'Entry Method', value: 'Book via motofit2.in or Instagram' },
                                { label: 'Eligible Rides', value: 'All periodic & overhaul bookings' },
                                { label: 'Reward', value: 'General Service + Engine Oil' },
                            ].map((item) => (
                                <div key={item.label} className="flex items-start gap-3 bg-[#050505] border border-[#ff5e1a]/20 rounded-lg px-4 py-2.5">
                                    <Star size={12} className="text-[#ff5e1a] mt-1 shrink-0" />
                                    <div>
                                        <p className="text-[11px] font-mono text-gray-400">{item.label}</p>
                                        <p className="text-white text-xs font-medium mt-0.5">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() => openBooking('General Service')}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-[#ff5e1a] text-[#ff5e1a] hover:bg-[#ff5e1a] hover:text-black font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                        >
                            <Star size={16} />
                            <span>Enter Service Draw</span>
                            <ChevronRight size={16} />
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowDetails(!showDetails)}
                            className="w-full flex items-center justify-center gap-1.5 mt-3 text-gray-400 hover:text-white text-xs font-mono transition-colors py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                        >
                            <Info size={12} />
                            <span>{showDetails ? 'Hide Terms' : 'View Terms & Conditions'}</span>
                        </button>

                        <AnimatePresence>
                            {showDetails && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <ul className="mt-3 space-y-1.5 text-[11px] font-mono text-gray-400 border-t border-[#1a1a1a] pt-3">
                                        <li>• Valid for confirmed bookings made via motofit2.in or @motofit_2.</li>
                                        <li>• All coupon &amp; draw redemptions require WhatsApp confirmation from Akshat or Samael.</li>
                                        <li>• MotoFit 2 reserves the right to revise campaign dates or terms.</li>
                                    </ul>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
}
