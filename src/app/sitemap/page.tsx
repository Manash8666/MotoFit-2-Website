import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/graphics/Badge';
import { COMPANY_DETAILS } from '@/config/company';

export const metadata: Metadata = {
    title: 'Sitemap',
    description: 'Navigate through all pages of the MotoFit 2 website. Find services, gallery, parts, blog logs, and brand hubs.',
    alternates: {
        canonical: 'https://motofit2.in/sitemap',
    },
};

export default function SitemapPage() {
    const sections = [
        {
            title: 'Main Navigation',
            links: [
                { name: 'Home', href: '/' },
                { name: 'About Us', href: '/about' },
                { name: 'Services', href: '/services' },
                { name: 'Gallery', href: '/gallery' },
                { name: 'Performance Parts', href: '/parts' },
                { name: 'Blog & Logs', href: '/blog' },
                { name: 'Contact & Bay Location', href: '/contact' },
            ],
        },
        {
            title: 'Brand & Specialty Hubs',
            links: [
                { name: 'Royal Enfield Service & Mods', href: '/royal-enfield-service-modification-ahmedabad' },
                { name: 'KTM Service & Performance', href: '/ktm-service-ahmedabad' },
                { name: 'Bajaj Service & Builds', href: '/bajaj-bike-service-ahmedabad' },
                { name: 'Yamaha Service & Upgrades', href: '/yamaha-bike-service-ahmedabad' },
                { name: 'Honda Scooter & Bike Service', href: '/honda-bike-service-ahmedabad' },
                { name: 'Kawasaki & Triumph Superbikes', href: '/kawasaki-service-ahmedabad' },
                { name: 'Accident Repair & Restoration', href: '/accidental-bike-repair-ahmedabad' },
                { name: 'Custom Bike Modifications', href: '/custom-bike-modification-ahmedabad' },
            ],
        },
        {
            title: 'Workshop & Policies',
            links: [
                { name: 'Google Maps Location', href: COMPANY_DETAILS.location.mapsLink, external: true },
                { name: 'YouTube (@motofit2)', href: 'https://www.youtube.com/@motofit2', external: true },
                { name: 'Instagram (@motofit_2)', href: 'https://www.instagram.com/motofit_2/', external: true },
                { name: 'Privacy Policy', href: '/privacy-policy' },
                { name: 'Terms & Engine Warranty', href: '/terms-of-service' },
                { name: 'Editorial Policy', href: '/editorial-policy' },
            ],
        },
    ];

    return (
        <main id="main-content" className="min-h-screen bg-[#050505] pt-24 pb-20 px-4 md:px-8">
            <div className="container mx-auto max-w-5xl">
                <div className="mb-12 border-b border-[#333] pb-8">
                    <Badge variant="default" className="mb-4">Navigation</Badge>
                    <h1 className="text-4xl md:text-6xl font-bold text-white uppercase mb-4">
                        Site <span className="text-[#ff5e1a]">Map</span>
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Complete directory of MotoFit 2 workshop hubs, services, spare parts, and documentation.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {sections.map((section, idx) => (
                        <div key={idx} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-6 hover:border-[#ff5e1a]/40 transition-colors">
                            <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wide flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-[#ff5e1a] rounded-sm" aria-hidden="true" />
                                {section.title}
                            </h2>
                            <ul className="space-y-3.5">
                                {section.links.map((link, lIdx) => (
                                    <li key={lIdx}>
                                        <Link
                                            href={link.href}
                                            target={link.external ? '_blank' : undefined}
                                            rel={link.external ? 'noopener noreferrer' : undefined}
                                            className="group/link flex items-center text-gray-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] rounded px-1 py-0.5"
                                        >
                                            <ArrowRight className="w-4 h-4 mr-2 text-[#444] group-hover/link:text-[#ff5e1a] transition-colors shrink-0" />
                                            <span className="font-mono text-xs md:text-sm tracking-wide">
                                                {link.name}
                                            </span>
                                            {link.external && <ExternalLink className="w-3 h-3 ml-2 opacity-60 shrink-0" />}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-16 pt-10 border-t border-[#222] text-center">
                    <p className="text-gray-500 font-mono text-xs">
                        &copy; {new Date().getFullYear()} MotoFit 2 Workshop Pvt. Ltd. Shop No 9, Chandkheda, Ahmedabad, Gujarat.
                    </p>
                </div>
            </div>
        </main>
    );
}
