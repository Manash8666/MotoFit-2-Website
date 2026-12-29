import { NextRequest, NextResponse } from 'next/server';
import {
    GEO_COOKIE_NAME,
    isAhmedabadCityName,
    isPointInAhmedabad,
    isVerifiedSearchOrAiBot,
    verifyAhmedabadGeoCookie,
} from '@/lib/security/geo-edge';

export const config = {
    matcher: ['/parts', '/parts/:path*'],
};

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Never redirect loop on the blocked view or non-page asset subpaths
    if (pathname.startsWith('/parts/ahmedabad-only')) {
        const res = NextResponse.next();
        res.headers.set('X-Robots-Tag', 'noindex, nofollow');
        return res;
    }

    const userAgent = request.headers.get('user-agent');
    const cookieToken = request.cookies.get(GEO_COOKIE_NAME)?.value;

    // 1. Verified physical Ahmedabad GPS cookie (for local carriers routing IP elsewhere)
    if (await verifyAhmedabadGeoCookie(cookieToken)) {
        const res = NextResponse.next();
        res.headers.set('Cache-Control', 'private, no-store');
        res.headers.set('Vary', 'X-Vercel-IP-City, Cookie, User-Agent');
        res.headers.set('X-MotoFit-Geo', 'ahmedabad-gps');
        return res;
    }

    // 2. Allow Search & AI Engine crawlers so Ahmedabad SEO/AEO/AIO/GEO metadata gets indexed
    if (isVerifiedSearchOrAiBot(userAgent)) {
        const res = NextResponse.next();
        res.headers.set('Vary', 'X-Vercel-IP-City, User-Agent');
        res.headers.set('X-MotoFit-Geo', 'search-ai-crawler');
        return res;
    }

    // 3. Evaluate Vercel Edge GeoIP headers (authoritative on production Vercel)
    const ipCity = request.headers.get('x-vercel-ip-city') || request.headers.get('cf-ipcity');
    const ipCountry = request.headers.get('x-vercel-ip-country') || request.headers.get('cf-ipcountry');
    const rawLat = request.headers.get('x-vercel-ip-latitude');
    const rawLng = request.headers.get('x-vercel-ip-longitude');
    const ipLat = rawLat !== null ? Number(rawLat) : NaN;
    const ipLng = rawLng !== null ? Number(rawLng) : NaN;

    const hasGeoHeaders = Boolean(
        ipCity || ipCountry || (Number.isFinite(ipLat) && Number.isFinite(ipLng))
    );

    if (!hasGeoHeaders) {
        // Local development / loopback environment without Edge GeoIP headers
        const res = NextResponse.next();
        res.headers.set('Cache-Control', 'private, no-store');
        res.headers.set('X-MotoFit-Geo', 'local-dev');
        return res;
    }

    const inAhmedabad =
        (!ipCountry || ipCountry.toUpperCase() === 'IN') &&
        (isAhmedabadCityName(ipCity) || isPointInAhmedabad(ipLat, ipLng));

    if (inAhmedabad) {
        const res = NextResponse.next();
        res.headers.set('Cache-Control', 'private, no-store');
        res.headers.set('Vary', 'X-Vercel-IP-City, Cookie, User-Agent');
        res.headers.set('X-MotoFit-Geo', 'ahmedabad-verified');
        return res;
    }

    // Visitor is outside Ahmedabad: rewrite cleanly to the region restriction notice with HTTP 403
    const blockUrl = request.nextUrl.clone();
    blockUrl.pathname = '/parts/ahmedabad-only';
    if (ipCity) {
        blockUrl.searchParams.set('city', decodeURIComponent(ipCity).slice(0, 48));
    }

    const blocked = NextResponse.rewrite(blockUrl, { status: 403 });
    blocked.headers.set('Cache-Control', 'private, no-store');
    blocked.headers.set('Vary', 'X-Vercel-IP-City, Cookie, User-Agent');
    blocked.headers.set('X-Robots-Tag', 'noindex, nofollow');
    blocked.headers.set('X-MotoFit-Geo', 'blocked-outside-ahmedabad');
    return blocked;
}
