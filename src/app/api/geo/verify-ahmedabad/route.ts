import { NextResponse } from 'next/server';
import {
    GEO_COOKIE_NAME,
    isPointInAhmedabad,
    signAhmedabadGeoCookie,
} from '@/lib/security/geo-edge';
import { checkRateLimit, getCallerIdentifier } from '@/lib/security/rate-limit';

export async function POST(request: Request) {
    const caller = getCallerIdentifier();
    const limit = checkRateLimit('geo-verify', caller, 15, 10 * 60 * 1000);
    if (!limit.allowed) {
        return NextResponse.json(
            { ok: false, message: 'Too many location verification attempts. Please wait a few minutes.' },
            { status: 429 }
        );
    }

    let body: { lat?: unknown; lng?: unknown } = {};
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ ok: false, message: 'Invalid location payload.' }, { status: 400 });
    }

    const lat = Number(body.lat);
    const lng = Number(body.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return NextResponse.json({ ok: false, message: 'Invalid GPS coordinates.' }, { status: 400 });
    }

    if (!isPointInAhmedabad(lat, lng)) {
        return NextResponse.json(
            {
                ok: false,
                message: 'Your GPS location is outside Ahmedabad city limits. The Parts catalog is exclusively available inside Ahmedabad.',
            },
            { status: 403 }
        );
    }

    const signed = await signAhmedabadGeoCookie();
    if (!signed) {
        return NextResponse.json(
            { ok: false, message: 'Geo verification service is unavailable.' },
            { status: 503 }
        );
    }

    const res = NextResponse.json({ ok: true, city: 'Ahmedabad' });
    res.cookies.set(GEO_COOKIE_NAME, signed.value, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/parts',
        maxAge: signed.maxAge,
    });
    return res;
}
