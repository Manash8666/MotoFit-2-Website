import type { Metadata } from 'next';
import { blogs as staticBlogs } from '@/data/blogs';
import { getBlogBySlug } from '@/actions/mansi-get-blogs';
import { notFound } from 'next/navigation';
import BlogPostClient from './BlogPostClient';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
    return staticBlogs.map((blog) => ({
        slug: blog.slug,
    }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    const blog = await getBlogBySlug(params.slug);
    if (!blog) {
        return {
            title: 'Article Not Found',
        };
    }
    return {
        title: blog.title,
        description: blog.excerpt,
        alternates: {
            canonical: `https://motofit2.in/blog/${blog.slug}`,
        },
        openGraph: {
            title: blog.title,
            description: blog.excerpt,
            type: 'article',
            images: blog.image ? [{ url: blog.image, alt: blog.title }] : undefined,
        },
    };
}

export default async function BlogPost({ params }: { params: { slug: string } }) {
    const blog = await getBlogBySlug(params.slug);

    if (!blog) {
        notFound();
    }

    return <BlogPostClient blog={blog} />;
}
