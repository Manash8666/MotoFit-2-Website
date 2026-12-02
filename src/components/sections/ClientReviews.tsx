'use client';

import { Star, ArrowRight, ShieldCheck, MessageCircle, Wrench, PhoneCall } from 'lucide-react';
import { motion } from 'framer-motion';
import { COMPANY_DETAILS } from '@/config/company';

interface ActionStatCardProps {
    icon: any;
    value: string;
    label: string;
    onClick?: () => void;
    href?: string;
}

function ActionStatCard({ icon: Icon, value, label, onClick, href }: ActionStatCardProps) {
    const inner = (
        <>
            <div className="mb-3 text-[#ff5e1a] p-2.5 bg-[#ff5e1a]/10 rounded-lg border border-[#ff5e1a]/20 group-hover:bg-[#ff5e1a]/20 transition-colors">
                <Icon size={20} strokeWidth={1.75} />
            </div>
            <span className="text-lg sm:text-xl font-bold text-white font-mono mb-1 tabular-nums">
                {value}
            </span>
            <span className="text-[#999] text-xs text-center group-hover:text-white transition-colors">
                {label}
            </span>
        </>
    );

    const cardClass =
        'relative p-5 bg-[#0a0a0a] border border-[#222] hover:border-[#ff5e1a]/50 flex flex-col items-center justify-center group rounded-xl transition-colors h-full min-h-[140px] w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]';

    if (href) {
        return (
            <a
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={cardClass}
            >
                {inner}
            </a>
        );
    }

    return (
        <button type="button" onClick={onClick} className={cardClass}>
            {inner}
        </button>
    );
}

export default function ClientReviews() {
    const handleOpenMansi = () => {
        window.dispatchEvent(new CustomEvent('open-mansi-chat'));
    };

    return (
        <section className="relative py-20 bg-[#050505] border-t border-[#1a1a1a] overflow-hidden">
            <div className="container mx-auto px-4 md:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-5xl font-bold text-white uppercase mb-3 font-heading">
                            Rider <span className="text-[#ff5e1a]">Feedback</span>
                        </h2>
                        <p className="text-gray-400 font-mono text-xs">
                            Verified reviews from Ahmedabad riders
                        </p>
                    </motion.div>

                    {/* Google Rating Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-12 bg-[#0a0a0a] border border-[#2a2a2a] rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12"
                    >
                        <div className="flex flex-col items-center md:items-start text-center md:text-left">
                            <div className="flex items-center gap-3 mb-2">
                                <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                <span className="text-xl font-bold text-white">Google Reviews</span>
                            </div>

                            <div className="text-5xl md:text-7xl font-bold text-white leading-none tracking-tight mb-2 tabular-nums">
                                4.7
                            </div>

                            <div className="flex items-center gap-1 mb-2" aria-label="4.7 out of 5 stars">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={20} className="fill-[#FBBC05] text-[#FBBC05]" />
                                ))}
                            </div>
                            <p className="text-gray-400 font-mono text-xs">Based on 162 Google reviews</p>
                        </div>

                        <div className="hidden md:block w-px h-28 bg-[#222]" />

                        <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-sm">
                            <h3 className="text-xl font-bold text-white mb-2">Join the MotoFit 2 Community</h3>
                            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                                Serviced with MotoFit 2 in Chandkheda? Share your experience and help fellow riders make an informed choice.
                            </p>
                            <a
                                href={COMPANY_DETAILS.location.mapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black font-semibold text-sm rounded-lg hover:bg-[#ff5e1a] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                            >
                                <span>Rate Us on Google</span>
                                <ArrowRight size={16} />
                            </a>
                        </div>
                    </motion.div>

                    {/* Direct Support Channels */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <ActionStatCard
                            icon={Star}
                            value="4.7 / 5"
                            label="162 Google Reviews"
                            href={COMPANY_DETAILS.location.mapsLink}
                        />
                        <ActionStatCard
                            icon={Wrench}
                            value="Ask Mansi"
                            label="Live Diagnostic Chat"
                            onClick={handleOpenMansi}
                        />
                        <ActionStatCard
                            icon={MessageCircle}
                            value="WhatsApp"
                            label="Direct Bay Estimates"
                            href="https://wa.me/917259625881?text=Hi%20MotoFit%202,%20I%20would%20like%20to%20inquire%20about%20my%20bike."
                        />
                        <ActionStatCard
                            icon={PhoneCall}
                            value="72596 25881"
                            label="Call Workshop Desk"
                            href="tel:+917259625881"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
