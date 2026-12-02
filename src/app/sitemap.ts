import { MetadataRoute } from 'next';
import { blogs } from '@/data/blogs';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://motofit2.in';
    const now = new Date();

    const staticRoutes = [
        { path: '', changeFrequency: 'daily' as const, priority: 1 },
        { path: '/about', changeFrequency: 'monthly' as const, priority: 0.8 },
        { path: '/services', changeFrequency: 'weekly' as const, priority: 0.9 },
        { path: '/gallery', changeFrequency: 'weekly' as const, priority: 0.7 },
        { path: '/parts', changeFrequency: 'weekly' as const, priority: 0.8 },
        { path: '/blog', changeFrequency: 'weekly' as const, priority: 0.8 },
        { path: '/contact', changeFrequency: 'monthly' as const, priority: 0.8 },
        { path: '/privacy-policy', changeFrequency: 'yearly' as const, priority: 0.3 },
        { path: '/terms-of-service', changeFrequency: 'yearly' as const, priority: 0.3 },
        { path: '/editorial-policy', changeFrequency: 'yearly' as const, priority: 0.4 },
        { path: '/sitemap', changeFrequency: 'monthly' as const, priority: 0.5 },
        // Brand & Specialty Service Hubs
        { path: '/royal-enfield-service-modification-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.8 },
        { path: '/ktm-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.8 },
        { path: '/bajaj-bike-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/yamaha-bike-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/honda-bike-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/tvs-bike-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/hero-bike-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/suzuki-bike-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/kawasaki-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/triumph-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/jawa-yezdi-service-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/accidental-bike-repair-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.8 },
        { path: '/bike-garage-chandkheda', changeFrequency: 'monthly' as const, priority: 0.8 },
        { path: '/bike-repair-near-motera', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/bike-tyre-replacement-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/custom-bike-modification-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.8 },
        { path: '/engine-oil-change-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.7 },
        { path: '/motorcycle-performance-upgrades-ahmedabad', changeFrequency: 'monthly' as const, priority: 0.8 },
    ];

    const blogRoutes = blogs.map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: now,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
    }));

    return [
        ...staticRoutes.map((route) => ({
            url: `${baseUrl}${route.path}`,
            lastModified: now,
            changeFrequency: route.changeFrequency,
            priority: route.priority,
        })),
        ...blogRoutes,
    ];
}
