'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MapPin, ShieldAlert, ArrowLeft, LocateFixed, PhoneCall } from 'lucide-react';
import { sanitizePlainText } from '@/lib/security/sanitize';

function DetectedCityBanner() {
    const searchParams = useSearchParams();
    const detectedCityRaw = searchParams.get('city');
    const detectedCity = detectedCityRaw ? sanitizePlainText(detectedCityRaw, 48) : null;

    if (!detectedCity) return null;
    return (
        <div className="rounded-xl bg-[#11131a] border border-white/10 p-4 text-xs font-mono text-gray-300">
            Detected connection region: <span className="text-white font-bold">{detectedCity}</span>
        </div>
    );
}

export default function AhmedabadOnlyPage() {
    const [checkingGps, setCheckingGps] = useState(false);
    const [gpsFeedback, setGpsFeedback] = useState<string | null>(null);

    const handleVerifyGps = () => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            setGpsFeedback('Location check is unavailable in this browser.');
            return;
        }
        setCheckingGps(true);
        setGpsFeedback(null);

        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    const res = await fetch('/api/geo/verify-ahmedabad', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            lat: pos.coords.latitude,
                            lng: pos.coords.longitude,
                        }),
                    });
                    const data = await res.json();
                    if (res.ok && data.ok) {
                        window.location.href = '/parts';
                        return;
                    }
                    setGpsFeedback(data.message || 'Location is outside Ahmedabad city limits.');
                } catch {
                    setGpsFeedback('Could not verify location. Please try again.');
                } finally {
                    setCheckingGps(false);
                }
            },
            () => {
                setCheckingGps(false);
                setGpsFeedback('Location permission denied. Only visitors physically in Ahmedabad can unlock the catalog.');
            },
            { enableHighAccuracy: false, timeout: 8000 }
        );
    };

    return (
        <main id="main-content" className="min-h-screen bg-[#050505] text-white pt-28 pb-20 px-4">
            <div className="max-w-2xl mx-auto rounded-3xl bg-[#0b0c10] border border-[#ff5e1a]/30 p-8 sm:p-10 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff5e1a]/15 border border-[#ff5e1a]/40 text-xs font-mono text-[#ff5e1a]">
                    <ShieldAlert size={14} aria-hidden="true" />
                    Ahmedabad Regional Access Only
                </div>

                <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white leading-tight">
                    MotoFit 2 Parts Store Is Available <span className="text-[#ff5e1a]">Exclusively in Ahmedabad</span>
                </h1>

                <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                    Our genuine &amp; MotoFit 2 branded hardware catalog is strictly reserved for motorcycle owners in{' '}
                    <strong className="text-white">Ahmedabad, Gujarat</strong> for local pickup and in-workshop installation at{' '}
                    <strong className="text-white">Shop No 9, Kirtan Complex, Nigam Nagar, New CG Road, Chandkheda (382424)</strong>. We do not ship or display parts outside Ahmedabad.
                </p>

                <Suspense fallback={null}>
                    <DetectedCityBanner />
                </Suspense>

                <div className="rounded-xl bg-[#11131a] border border-white/10 p-4 space-y-2 text-xs text-gray-300">
                    <p className="font-semibold text-white flex items-center gap-2">
                        <MapPin size={14} className="text-[#00d1ff]" aria-hidden="true" />
                        Ahmedabad Service Zones Covered
                    </p>
                    <p className="leading-relaxed text-gray-400">
                        Chandkheda · Motera · New CG Road · Sabarmati · Ranip · Gota · Sola · SG Highway · Vastrapur · Bodakdev · Prahlad Nagar · Satellite · Thaltej · Navrangpura · Maninagar
                    </p>
                </div>

                {/* Carrier mobile IP fallback */}
                <div className="pt-2 space-y-3 border-t border-white/10">
                    <p className="text-xs text-gray-400">
                        Physically in Ahmedabad on a mobile network routing IP outside Gujarat? Verify your GPS location:
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={handleVerifyGps}
                            disabled={checkingGps}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-xs transition-colors disabled:opacity-50"
                        >
                            <LocateFixed size={15} />
                            {checkingGps ? 'Checking Ahmedabad GPS...' : 'I Am in Ahmedabad — Verify GPS'}
                        </button>
                        <a
                            href="tel:+917259625881"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white"
                        >
                            <PhoneCall size={14} className="text-[#00d1ff]" />
                            Call +91 72596 25881
                        </a>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-white/5 border border-white/10 text-xs font-medium text-gray-300"
                        >
                            <ArrowLeft size={14} />
                            Back to Home
                        </Link>
                    </div>
                    {gpsFeedback && (
                        <p role="status" className="text-xs font-mono text-[#ff5e1a]">
                            {gpsFeedback}
                        </p>
                    )}
                </div>
            </div>
        </main>
    );
}
