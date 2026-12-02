'use client';

import { Badge } from '@/components/ui/graphics/Badge';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useBooking } from '@/context/BookingContext';
import type { ProjectEntry } from '@/services/mansi/agents/admin-store';

interface Props {
    projects: ProjectEntry[];
}

export default function FeaturedProjects({ projects }: Props) {
    const { openBooking } = useBooking();

    return (
        <section className="relative bg-[#050505] py-20 overflow-hidden border-t border-[#1a1a1a]">
            <div className="container mx-auto px-4 md:px-8">
                <div className="mb-12">
                    <Badge variant="orange" className="mb-4">Recent Work</Badge>
                    <h2 className="text-3xl md:text-5xl font-bold text-white uppercase mb-3">
                        Our <span className="text-[#ff5e1a]">Projects</span>
                    </h2>
                    <p className="text-gray-400 max-w-xl">
                        From periodic services to ground-up restorations at MotoFit 2 Chandkheda.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <button
                        type="button"
                        onClick={() => openBooking('Interceptor 650 Service Inquiry')}
                        className="lg:col-span-2 relative h-[400px] bg-[#0a0a0a] rounded-2xl overflow-hidden group border border-[#262626] hover:border-[#ff5e1a]/50 transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                    >
                        <Image
                            src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80"
                            alt="Interceptor 650 Complete Service at MotoFit 2 Ahmedabad"
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width: 1024px) 100vw, 66vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                        <div className="absolute bottom-6 left-6 right-6">
                            <Badge variant="orange" className="mb-3">Latest Delivery</Badge>
                            <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">Interceptor 650 Complete Service</h3>
                            <p className="text-gray-300 text-sm max-w-md">
                                Full engine service, chain adjustment, brake overhaul, and 40-point inspection completed with genuine parts.
                            </p>
                        </div>
                    </button>

                    <div className="bg-[#0a0a0a] rounded-2xl border border-[#262626] p-6 flex flex-col">
                        <h3 className="text-[#ff5e1a] font-mono text-xs uppercase tracking-wider mb-4">
                            Recent Deliveries
                        </h3>

                        <div className="flex-grow space-y-2">
                            {projects.map((project, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => openBooking(`Project Inquiry: ${project.name}`)}
                                    className="w-full text-left group flex items-center justify-between p-3 rounded-lg hover:bg-[#141414] transition-colors cursor-pointer border border-transparent hover:border-[#2a2a2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                >
                                    <div>
                                        <div className="text-white font-medium text-sm group-hover:text-[#ff5e1a] transition-colors">
                                            {project.name}
                                        </div>
                                        <div className="text-gray-400 text-xs font-mono">
                                            {project.type} · {project.date}
                                        </div>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-[#ff5e1a] transition-colors shrink-0" />
                                </button>
                            ))}
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#222]">
                            <Link
                                href="/gallery"
                                className="flex items-center justify-center gap-2 text-sm font-semibold text-white hover:text-[#ff5e1a] transition-colors group"
                            >
                                <span>View Full Gallery</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
