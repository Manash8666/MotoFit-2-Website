"use client";

import { MapPin, Clock, Phone, Navigation } from "lucide-react";
import { COMPANY_DETAILS } from "@/config/company";
import dynamic from "next/dynamic";

const GooglePlaceMap = dynamic(() => import("@/components/maps/GooglePlaceMap"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full min-h-[400px] bg-[#0a0a0a] border border-[#222] rounded-2xl flex items-center justify-center">
            <span className="text-gray-400 font-mono text-xs">Loading Google Maps...</span>
        </div>
    ),
});

export default function LocationSection() {
    return (
        <section className="py-20 bg-[#080a0d] border-t border-[#1f1f1f]">
            <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12">
                <div className="flex flex-col justify-center">
                    <h2 className="text-3xl md:text-4xl font-bold uppercase text-[#ff5e1a] mb-6">
                        Visit the Workshop
                    </h2>
                    <div className="space-y-6 text-gray-300">
                        <div className="flex items-start gap-4">
                            <MapPin className="text-[#ff5e1a] shrink-0 mt-1" size={20} />
                            <div>
                                <p className="font-bold text-white text-xl">MotoFit 2 Hub</p>
                                <p>Shop No 9, Kirtan Complex,</p>
                                <p>Nigam Nagar, New CG Road,</p>
                                <p>Chandkheda, Ahmedabad, Gujarat 382424</p>
                                <div className="mt-4 p-3 bg-white/5 border border-white/10 rounded-lg">
                                    <p className="text-xs font-mono text-[#ff5e1a]">Franchise &amp; Pickup Support Zone</p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Covers Chandkheda, Motera, Sabarmati, Naroda, Kalol, Nikol, Vastral, and Gandhinagar.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <Phone className="text-[#ff5e1a] shrink-0" size={20} />
                            <a href="tel:+917259625881" className="font-bold text-white hover:text-[#ff5e1a] transition-colors">
                                +91 72596 25881
                            </a>
                        </div>

                        <div className="flex items-start gap-4">
                            <Clock className="text-[#ff5e1a] shrink-0 mt-1" size={20} />
                            <div className="text-sm space-y-1">
                                <p><span className="text-white font-semibold">Mon – Sat:</span> 09:00 AM – 08:00 PM</p>
                                <p><span className="text-[#ff5e1a] font-semibold">Wednesday:</span> Closed (Maintenance Sabbatical)</p>
                                <p><span className="text-white font-semibold">Sunday:</span> 10:00 AM – 06:00 PM</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex gap-4">
                        <a
                            href={COMPANY_DETAILS.location.mapsLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Get directions to MotoFit 2 on Google Maps"
                            className="bg-white text-black px-6 py-3 rounded-lg font-semibold text-sm hover:bg-[#ff5e1a] hover:text-white transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                        >
                            <Navigation size={16} />
                            <span>Get Directions</span>
                        </a>
                    </div>
                </div>

                <div className="h-full min-h-[400px]">
                    <GooglePlaceMap
                        placeId={COMPANY_DETAILS.location.placeId}
                        center={{ lat: COMPANY_DETAILS.location.lat, lng: COMPANY_DETAILS.location.lng }}
                        className="h-full min-h-[420px]"
                        showSearch={true}
                    />
                </div>
            </div>
        </section>
    );
}
