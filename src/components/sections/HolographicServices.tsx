'use client';

import { motion, useMotionTemplate, useMotionValue } from 'framer-motion';
import { Badge } from '@/components/ui/graphics/Badge';
import { ArrowRight, Settings, Wrench, Gauge, ShieldCheck } from 'lucide-react';
import { useBooking } from '@/context/BookingContext';

interface ServiceCardProps {
    title: string;
    description: string;
    icon: any;
    index: number;
    onClick: () => void;
}

function ServiceCard({ title, description, icon: Icon, index, onClick }: ServiceCardProps) {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
        const { left, top } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    }

    return (
        <button
            type="button"
            className="group relative border border-[#222] bg-[#0a0a0a] overflow-hidden cursor-pointer text-left w-full flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
            onMouseMove={handleMouseMove}
            onClick={onClick}
        >
            <motion.div
                className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                    background: useMotionTemplate`
                        radial-gradient(
                            500px circle at ${mouseX}px ${mouseY}px,
                            rgba(255, 94, 26, 0.12),
                            transparent 80%
                        )
                    `,
                }}
            />
            <div className="relative h-full p-7 flex flex-col w-full">
                <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#141414] border border-[#2a2a2a] text-[#ff5e1a]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>

                <h3 className="mb-3 text-xl font-bold uppercase text-white group-hover:text-[#ff5e1a] transition-colors">
                    {title}
                </h3>

                <p className="mb-6 flex-grow text-gray-400 leading-relaxed text-sm">
                    {description}
                </p>

                <div className="mt-auto pt-5 border-t border-[#222] flex items-center justify-between w-full">
                    <span className="text-xs font-mono text-gray-500">
                        SVC_0{index + 1}
                    </span>
                    <ArrowRight className="h-4 w-4 text-gray-500 group-hover:text-[#ff5e1a] group-hover:translate-x-1 transition-transform" />
                </div>
            </div>
        </button>
    );
}

export default function HolographicServices() {
    const { openBooking } = useBooking();
    const services = [
        {
            title: 'Bike Service Near Chandkheda',
            description: 'Periodic maintenance for 100cc scooters to 1000cc+ superbikes. Motul oil change, filter checks, brake overhaul, and chain calibration.',
            icon: Wrench,
        },
        {
            title: 'Accident Repair in Ahmedabad',
            description: 'Lapsed insurance renewal assistance, chassis alignment inspection, fork rebuilds, and OEM panel color restoration.',
            icon: ShieldCheck,
        },
        {
            title: 'Engine Rebuilds & Overhauls',
            description: '1-Year Warranty on Full-Engine and 8-Month Warranty on Half-Engine work, assembled with micrometer precision.',
            icon: Settings,
        },
        {
            title: 'Custom Mods & ECU Tuning',
            description: 'Performance exhausts, Powertronic ECU remapping, ergonomic touring setups, and ground-up custom builds.',
            icon: Gauge,
        },
    ];

    return (
        <section id="services" className="relative py-24 bg-[#050505]">
            <div className="container mx-auto px-4 md:px-8">
                <div className="mb-14 max-w-2xl">
                    <Badge variant="cyan" className="mb-4">Ahmedabad&apos;s Trusted Workshop</Badge>
                    <h2 className="text-3xl md:text-5xl font-bold uppercase text-white leading-tight mb-4">
                        Motorcycle Garage <span className="text-[#ff5e1a]">Near You</span>
                    </h2>
                    <p className="text-gray-400 text-base md:text-lg leading-relaxed">
                        Located near New CG Road, Chandkheda, <strong className="text-white">MotoFit 2 Hub</strong> serves riders across <span className="text-[#ff5e1a]">Motera, Sabarmati, Naroda, Kalol, Nikol, and Gandhinagar</span>.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border border-[#222] rounded-2xl overflow-hidden">
                    {services.map((service, i) => (
                        <ServiceCard key={i} index={i} {...service} onClick={() => openBooking(service.title)} />
                    ))}
                </div>
            </div>
        </section>
    );
}
