'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface TeamMember {
    name: string;
    role: string;
    desc: string;
    specialty?: string;
    delay: number;
}

export function TeamCard({ name, role, desc, specialty, delay, image }: TeamMember & { image?: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: delay, ease: [0.22, 1, 0.36, 1] }}
            className="group relative h-full w-full"
        >
            {/* Main Card Container */}
            <div className="relative w-full h-full p-[1px] rounded-2xl bg-[#262626] group-hover:bg-[#ff5e1a]/60 transition-colors duration-300 overflow-visible z-10 shadow-xl">

                {/* Inner Content Area */}
                <div className="w-full h-full bg-[#111] rounded-[15px] overflow-hidden flex flex-col relative">

                    {/* Optional Image */}
                    {image ? (
                        <div className="relative w-full h-48 mb-4 overflow-hidden border-b border-white/10 group-hover:border-[#ff5e1a]/40 transition-colors duration-300">
                            <Image
                                src={image}
                                alt={`${name} - ${role} at MotoFit 2`}
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                className="object-cover object-top transition-all duration-500 grayscale group-hover:grayscale-0"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent opacity-80 z-10" />
                        </div>
                    ) : (
                        // Decorative header for non-image cards
                        <div className="h-16 w-full bg-gradient-to-b from-white/5 to-transparent flex items-center justify-center">
                            <div className="w-8 h-1 bg-white/10 rounded-full" />
                        </div>
                    )}

                    <div className="p-6 md:p-8 flex flex-col flex-grow">
                        {/* Role Badge */}
                        <div className="mb-5">
                            <span className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#ff5e1a] text-xs font-mono tracking-widest uppercase group-hover:bg-[#ff5e1a] group-hover:text-black transition-colors duration-300">
                                {role}
                            </span>
                        </div>

                        {/* Name & Desc */}
                        <div className="flex-grow space-y-3">
                            <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter group-hover:text-[#ff5e1a] transition-colors duration-300">
                                {name}
                            </h3>
                            <p className="text-gray-400 font-light text-sm leading-relaxed group-hover:text-gray-200 transition-colors duration-300">
                                {desc}
                            </p>
                        </div>

                        {/* Specialty Footer */}
                        {specialty && (
                            <div className="pt-5 border-t border-white/10 mt-6">
                                <p className="text-xs text-[#00d1ff] font-mono uppercase tracking-widest">
                                    Core Ability: <span className="text-white">{specialty}</span>
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
