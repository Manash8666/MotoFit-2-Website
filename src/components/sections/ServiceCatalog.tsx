'use client';

import { Badge } from '@/components/ui/graphics/Badge';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/layout/Card';
import { GlassButton } from '@/components/ui/buttons/GlassButton';
import { useBooking } from '@/context/BookingContext';
import { Wrench, Zap, Gauge, Palette, ShieldCheck, CheckCircle2, Crosshair, Hammer, Bike, Star, ArrowRight } from 'lucide-react';

export default function ServiceCatalog() {
    const { openBooking } = useBooking();

    const services = [
        {
            title: '1. Precision Engine & Performance Surgery',
            subtitle: 'Factory tolerance restoration',
            icon: <Gauge className="text-[#00d1ff]" size={24} />,
            description: 'We restore factory tolerances using micrometers, feeler gauges, and digital OBD-2 diagnostics.',
            features: [
                'Valve Clearance & Tappet Shimming (RE 650 / KTM / Classics)',
                'Ultrasonic Injector & Carburetor Cleaning',
                'Decarbonization & Cylinder Head Overhaul',
                'ECU Diagnostics & Dyno Remapping',
            ],
            techNote: 'Every head and crank assembly bolt is digitally torqued to OEM specification with a 1-Year Engine Warranty on full rebuilds.',
            seoInit: 'Engine Overhaul',
        },
        {
            title: '2. Suspension & Chassis Dynamics',
            subtitle: 'Handling tuned for Ahmedabad roads',
            icon: <Crosshair className="text-[#ff5e1a]" size={24} />,
            description: 'Resolve high-speed handlebar wobble, front dive, and harsh rebound across New CG Road and SG Highway.',
            features: [
                'Fork Oil & Seal Overhaul (Weight-Matched Viscosity)',
                'Swingarm Pivot Cleaning & Greasing',
                'Steering Cone-Set Bearing Calibration',
                'Rear Shock Preload & Damping Setup',
            ],
            techNote: '80% of speed wobble on urban roads comes from notched steering cone-set bearings or rim runout — verified without hammering.',
            seoInit: 'Chassis & Forks',
        },
        {
            title: '3. Fuel & Cooling Optimization',
            subtitle: '45°C summer thermal defense',
            icon: <Zap className="text-[#ffcc00]" size={24} />,
            description: 'Keep liquid-cooled and air/oil-cooled engines stable in standstill Visat Circle summer traffic.',
            features: [
                'Radiator Descaling & High-Boiling Coolant Flush',
                'Throttle Body Synchronization',
                'DOT 5.1 Hydraulic Brake Bleeding',
                'Fuel Pump Pressure & E20 Seal Inspection',
            ],
            techNote: 'Dust-choked radiator fins and degraded coolant cause rapid fan cycling and power fade during summer rides.',
            seoInit: 'Thermal & Fuel',
        },
        {
            title: '4. Aesthetic Protection & Detailing',
            subtitle: 'Paint & metal preservation',
            icon: <Palette className="text-[#c084fc]" size={24} />,
            description: 'Protect glossy tanks and matte stealth finishes against UV fade, swirl marks, and monsoon corrosion.',
            features: [
                '9H Ceramic Coating Application',
                'Paint Protection Film (PPF) for High-Impact Zones',
                'Deep Drivetrain De-greasing',
                'Underbody & Exhaust Anti-Rust Shielding',
            ],
            techNote: 'High UV exposure and road grime dull exposed clear coats quickly without sacrificial hydrophobic protection.',
            seoInit: 'Detailing & PPF',
        },
        {
            title: '5. Accidental Repairs & Insurance Support',
            subtitle: 'Structural crash restoration',
            icon: <Hammer className="text-[#ff3366]" size={24} />,
            description: 'Complete crash recovery with OEM spares, lapsed insurance renewal support, and documented itemized estimates.',
            features: [
                'Lapsed Insurance Renewal Support',
                'Chassis & Frame Alignment Inspection',
                'Front Fork & Wheel Trueing',
                'Full Body Panel & OEM Color Restoration',
            ],
            techNote: 'Straightening bent parts with guesswork compromises handling stability — damaged structural components are replaced with genuine spares.',
            seoInit: 'Crash Recovery',
        },
        {
            title: '6. Custom Modification & Touring Builds',
            subtitle: 'Built around your riding style',
            icon: <Bike className="text-[#22c55e]" size={24} />,
            description: 'Functional upgrades for highway touring, street response, and ergonomics.',
            features: [
                'Powertronic / RapidBike ECU Calibration',
                'Full-System & Slip-On Exhaust Tuning',
                'LED Auxiliary Lighting & Tail Tidy Fitment',
                'Saddle Stays, Crash Guards & Touring Windscreens',
            ],
            techNote: 'Free-flow exhausts and high-flow air filters always include AFR verification so your engine never runs dangerously lean.',
            seoInit: 'Custom Builds',
        },
    ];

    return (
        <section className="py-20 bg-[#0a0a0a] relative overflow-hidden border-t border-[#222]">
            <div className="container mx-auto px-4 md:px-8 relative z-10">
                <div className="text-center mb-14 space-y-4">
                    <Badge variant="orange">Chandkheda Engineering Facility</Badge>
                    <h2 className="text-3xl md:text-5xl font-bold text-white uppercase max-w-4xl mx-auto">
                        We restore the <span className="text-[#ff5e1a]">tolerance and feel</span> of your machine
                    </h2>

                    <div className="mt-6 max-w-3xl mx-auto bg-[#111] border border-[#2a2a2a] p-6 rounded-2xl text-left border-l-4 border-l-[#ff5e1a]">
                        <h3 className="text-[#ff5e1a] font-semibold uppercase text-xs tracking-wider mb-2">
                            MotoFit 2 Workshop Standard
                        </h3>
                        <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                            Unlike generic roadside garages, MotoFit 2 combines <strong>Digital OBD-2 Diagnostics</strong>, <strong>Laser Chain Alignment</strong>, and <strong>Ultrasonic Fuel Cleaning</strong> across scooters, daily commuters, Royal Enfields, KTMs, and imported superbikes.
                        </p>
                    </div>

                    <div className="inline-flex items-center justify-center gap-2 text-[#ffcc00] font-mono text-xs pt-2">
                        <div className="flex items-center gap-0.5" aria-hidden="true">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={14} className="fill-[#ffcc00] text-[#ffcc00]" />
                            ))}
                        </div>
                        <span className="text-gray-300">4.7 / 5 across 162 Google reviews</span>
                    </div>
                </div>

                {/* Services Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
                    {services.map((service, i) => (
                        <Card
                            key={i}
                            variant="default"
                            className="h-full bg-[#070707] border-[#262626] hover:border-[#ff5e1a]/50 transition-colors flex flex-col"
                        >
                            <CardHeader>
                                <div className="flex justify-between items-start mb-3">
                                    <div className="p-2.5 bg-[#141414] rounded-lg border border-[#2a2a2a]">
                                        {service.icon}
                                    </div>
                                    <Badge variant="default" size="sm">{service.seoInit}</Badge>
                                </div>
                                <CardTitle className="text-xl text-white">{service.title}</CardTitle>
                                <CardDescription className="text-[#ff5e1a] font-mono text-xs">{service.subtitle}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow flex flex-col">
                                <p className="text-gray-400 text-sm mb-5 leading-relaxed">
                                    {service.description}
                                </p>

                                <div className="mb-5 p-3.5 rounded-lg bg-[#0f0f0f] border border-[#222] border-l-2 border-l-[#ff5e1a]">
                                    <div className="flex gap-2 items-start">
                                        <ShieldCheck className="text-[#ff5e1a] shrink-0 mt-0.5" size={16} />
                                        <p className="text-xs text-gray-300 leading-relaxed">
                                            {service.techNote}
                                        </p>
                                    </div>
                                </div>

                                <ul className="space-y-2.5 mb-6 flex-grow">
                                    {service.features.map((feature, f) => (
                                        <li key={f} className="flex items-start gap-2.5 text-sm text-gray-300">
                                            <CheckCircle2 size={15} className="text-[#ff5e1a] shrink-0 mt-0.5" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    type="button"
                                    onClick={() => openBooking(service.title)}
                                    className="mt-auto w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#121212] border border-[#2a2a2a] hover:border-[#ff5e1a] text-xs font-mono text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                >
                                    <span>Book Inspection</span>
                                    <ArrowRight size={14} className="text-[#ff5e1a]" />
                                </button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* The Chain Lab */}
                <div className="mb-16 p-8 bg-[#0f0f0f] rounded-2xl border border-[#ff5e1a]/30">
                    <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="md:w-1/3 text-center md:text-left">
                            <h3 className="text-2xl md:text-3xl font-bold text-[#ff5e1a] uppercase leading-tight">The Chain Lab</h3>
                            <p className="text-xs text-gray-400 mt-2 font-mono">Laser Aligned · Ceramic Waxed</p>
                            <p className="text-gray-400 text-sm mt-3">In dusty Gujarat conditions, dry sprays attract grit. We deep-clean and align your entire drivetrain.</p>
                        </div>
                        <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-300">
                            {[
                                'Laser-Guided Wheel Alignment',
                                'O-Ring Safe Solvent Bath',
                                'High-Speed Ceramic Waxing',
                                'Sprocket Wear Analysis',
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2.5 bg-[#070707] p-3 rounded-lg border border-[#222]">
                                    <CheckCircle2 className="text-[#ff5e1a] shrink-0" size={16} />
                                    <span className="font-medium text-xs sm:text-sm">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Service Turnaround Matrix */}
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 text-[#ff5e1a] mb-2">
                            <Wrench size={18} />
                            <h3 className="text-2xl font-bold text-white uppercase">Service Turnaround &amp; Scope</h3>
                        </div>
                        <p className="text-gray-400 text-sm">Every job begins with a complimentary physical check and transparent digital estimate.</p>
                    </div>

                    <div className="bg-[#070707] border border-[#2a2a2a] rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#0d0d0d] text-xs font-mono text-gray-400 border-b border-[#222]">
                                        <th className="p-4 sm:p-5">Service Tier</th>
                                        <th className="p-4 sm:p-5">Turnaround</th>
                                        <th className="p-4 sm:p-5">Recommended For</th>
                                        <th className="p-4 sm:p-5 text-right">Estimate Policy</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#1f1f1f] text-sm">
                                    <tr className="hover:bg-white/[0.03] transition-colors">
                                        <td className="p-4 sm:p-5 font-semibold text-white">Express Service</td>
                                        <td className="p-4 sm:p-5 text-gray-300 font-mono tabular-nums">Same Day</td>
                                        <td className="p-4 sm:p-5 text-gray-400">Scooters &amp; Commuters (Activa, Shine, Pulsar)</td>
                                        <td className="p-4 sm:p-5 text-right font-mono text-[#00d1ff]">On Inspection</td>
                                    </tr>
                                    <tr className="hover:bg-white/[0.03] transition-colors">
                                        <td className="p-4 sm:p-5 font-semibold text-white">Pro Performance</td>
                                        <td className="p-4 sm:p-5 text-gray-300 font-mono tabular-nums">1 Full Day</td>
                                        <td className="p-4 sm:p-5 text-gray-400">Mid-segment (RE, KTM, Dominar, Apache)</td>
                                        <td className="p-4 sm:p-5 text-right font-mono text-[#ff5e1a]">On Inspection</td>
                                    </tr>
                                    <tr className="hover:bg-white/[0.03] transition-colors">
                                        <td className="p-4 sm:p-5 font-semibold text-white">Superbike Lab</td>
                                        <td className="p-4 sm:p-5 text-gray-300 font-mono tabular-nums">2–3 Days</td>
                                        <td className="p-4 sm:p-5 text-gray-400">600cc+ (Triumph, Kawasaki, Ducati, BMW)</td>
                                        <td className="p-4 sm:p-5 text-right font-mono text-[#ffcc00]">Itemized Quote</td>
                                    </tr>
                                    <tr className="hover:bg-white/[0.03] transition-colors">
                                        <td className="p-4 sm:p-5 font-semibold text-white">Accident Repair</td>
                                        <td className="p-4 sm:p-5 text-gray-300 font-mono tabular-nums">5–15 Days</td>
                                        <td className="p-4 sm:p-5 text-gray-400">Crash restoration &amp; lapsed insurance renewal</td>
                                        <td className="p-4 sm:p-5 text-right font-mono text-[#ff6688]">Damage Assessment</td>
                                    </tr>
                                    <tr className="hover:bg-white/[0.03] transition-colors">
                                        <td className="p-4 sm:p-5 font-semibold text-white">Custom Build</td>
                                        <td className="p-4 sm:p-5 text-gray-300 font-mono tabular-nums">30–90 Days</td>
                                        <td className="p-4 sm:p-5 text-gray-400">Bespoke cafe racers, big-bore &amp; touring rigs</td>
                                        <td className="p-4 sm:p-5 text-right font-mono text-gray-300">Scope Based</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div className="p-5 bg-[#0a0a0a] border-t border-[#222] text-center">
                            <GlassButton variant="orange" onClick={() => openBooking('Service Inquiry')}>
                                Schedule Free Inspection
                            </GlassButton>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
