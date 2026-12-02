'use client';

import { motion } from 'framer-motion';
import { Instagram } from 'lucide-react';

export default function InstagramPortal3D() {
    return (
        <motion.a
            href="https://www.instagram.com/motofit_2"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MotoFit 2 builds and exhaust sound reels on Instagram"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -5, rotateX: 10, rotateY: 10 }}
            className="group relative block"
        >
            {/* Base Layer */}
            <div className="relative bg-[#141414] border border-[#E1306C]/60 group-hover:border-[#E1306C] p-3 rounded-2xl shadow-lg transition-colors duration-300">
                {/* The Icon */}
                <div className="relative z-10 text-[#E1306C] group-hover:text-white transition-colors duration-300">
                    <Instagram size={28} strokeWidth={2.5} />
                </div>
            </div>

            {/* Float Label */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap">
                <span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full border border-white/10 uppercase tracking-widest">
                    Follow the Roar
                </span>
            </div>
        </motion.a>
    );
}

