import { NextRequest, NextResponse } from 'next/server';
import { generateTrendingBlog } from '@/actions/mansi-auto-blog';
import { isAuthorizedApiRequest, getVerifiedAdminSession } from '@/lib/security/auth';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const TOPIC_ROTATION = [
    "Why 15W-50 Synthetic Oil is Mandatory for Royal Enfield & KTM in Ahmedabad 45°C Summer Heat",
    "How E20 Petrol Melts Carburetor Rubber Seals & The MotoFit 2 Survival Treatment",
    "Sintered vs Organic Brake Pads: Real Stopping Distance Science on New CG Road",
    "Dyno Tuning the Interceptor 650: Unlocking 54 BHP and Mid-Range Torque Without Overheating",
    "The 60-Point Pre-Monsoon Motorcycle Survival Protocol for Ahmedabad Waterlogging",
    "Gold O-Ring vs Heavy Duty Chain Sprocket Kits: How Gujarat Dust Destroys Drivetrains",
];

export async function GET(req: NextRequest) {
    try {
        const adminSession = getVerifiedAdminSession();
        const apiAuthorized = isAuthorizedApiRequest(req, [
            process.env.CRON_SECRET,
            process.env.ADMIN_SECRET,
        ]);

        // Fail closed in production; allow local dev trigger without secret
        const isDev = process.env.NODE_ENV !== 'production';
        if (!adminSession.valid && !apiAuthorized && !isDev) {
            return NextResponse.json({ error: 'Unauthorized cron trigger' }, { status: 401 });
        }

        const monthIndex = new Date().getMonth();
        const selectedTopic = TOPIC_ROTATION[monthIndex % TOPIC_ROTATION.length];

        console.log(`[Monthly Blog Cron] Starting automated generation for topic: "${selectedTopic}"`);
        const blogResult = await generateTrendingBlog(selectedTopic);

        if (!blogResult.success) {
            return NextResponse.json(
                {
                    success: false,
                    topic: selectedTopic,
                    error: blogResult.error,
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            timestamp: new Date().toISOString(),
            topic: selectedTopic,
            blog: {
                title: blogResult.title,
                slug: blogResult.slug,
            },
        });
    } catch (error) {
        console.error('[Monthly Blog Cron] Error generating automated blog:', error);
        return NextResponse.json(
            { success: false, error: 'Automated blog generation failed' },
            { status: 500 }
        );
    }
}
