'use client';

import { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/graphics/Badge';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, User, Calendar, Clock, Share2, Check } from 'lucide-react';
import type { BlogPost } from '@/data/blogs';
import { sanitizeBlogHtml } from '@/lib/security/sanitize';

export default function BlogPostClient({ blog }: { blog: BlogPost }) {
    const [copied, setCopied] = useState(false);
    const safeHtml = useMemo(() => sanitizeBlogHtml(blog.content), [blog.content]);

    const handleShare = async () => {
        const url = typeof window !== 'undefined' ? window.location.href : `https://motofit2.in/blog/${blog.slug}`;
        try {
            if (typeof navigator !== 'undefined' && navigator.share) {
                await navigator.share({ title: blog.title, text: blog.excerpt, url });
                return;
            }
            if (typeof navigator !== 'undefined' && navigator.clipboard) {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
            }
        } catch {
            // User canceled share sheet
        }
    };

    return (
        <main id="main-content" className="min-h-screen bg-[#050505] pb-24 relative overflow-hidden">
            {/* Hero */}
            <div className="relative h-[56vh] md:h-[72vh] w-full">
                <Image
                    src={blog.image}
                    alt={blog.title}
                    fill
                    className="object-cover"
                    priority
                    sizes="100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-black/30" />

                <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 md:px-8 pb-10">
                    <Link
                        href="/blog"
                        className="inline-flex items-center text-[#ff5e1a] mb-6 hover:-translate-x-1 transition-transform font-mono text-xs uppercase tracking-widest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] rounded px-1"
                    >
                        <ArrowLeft size={16} className="mr-2" /> Back to Logs
                    </Link>

                    <div className="flex flex-wrap gap-2 mb-5">
                        {blog.tags.map((tag) => (
                            <Badge key={tag} variant="orange">{tag}</Badge>
                        ))}
                    </div>

                    <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white uppercase mb-6 max-w-4xl leading-[0.95]">
                        {blog.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-6 text-sm font-mono text-gray-400 border-t border-[#333] pt-5 max-w-2xl">
                        <span className="flex items-center gap-2 text-white">
                            <User size={16} className="text-[#ff5e1a]" /> {blog.author}
                        </span>
                        <span className="flex items-center gap-2">
                            <Calendar size={16} /> {blog.date}
                        </span>
                        <span className="flex items-center gap-2">
                            <Clock size={16} /> {blog.readTime}
                        </span>
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <article className="container mx-auto px-4 md:px-8 max-w-3xl pt-12">
                <div className="prose prose-invert prose-lg max-w-none
                    prose-h2:text-white prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:font-bold prose-h2:mt-10 prose-h2:mb-4 prose-h2:text-left
                    prose-h3:text-white prose-h3:text-xl prose-h3:font-semibold prose-h3:mt-8 prose-h3:mb-3
                    prose-p:text-gray-300 prose-p:leading-relaxed prose-p:mb-5 prose-p:text-left
                    prose-li:text-gray-300 prose-li:text-left
                    prose-strong:text-[#ff5e1a]
                    marker:text-[#ff5e1a]"
                >
                    <p className="lead text-lg md:text-xl text-gray-200 font-normal mb-10 border-l-4 border-[#ff5e1a] pl-5">
                        {blog.excerpt}
                    </p>

                    <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
                </div>

                <div className="mt-16 pt-8 border-t border-[#333] flex flex-wrap justify-between items-center gap-4">
                    <p className="font-mono text-gray-400 text-xs uppercase tracking-wider">Share this technical note</p>
                    <button
                        type="button"
                        onClick={handleShare}
                        aria-label="Share this article"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1a1a1a] border border-[#333] text-white text-xs font-mono hover:bg-[#ff5e1a] hover:border-[#ff5e1a] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                    >
                        {copied ? <Check size={16} /> : <Share2 size={16} />}
                        <span>{copied ? 'Link copied' : 'Share article'}</span>
                    </button>
                </div>
            </article>
        </main>
    );
}
