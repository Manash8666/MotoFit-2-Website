'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Wrench, AlertCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { generateTrendingBlog } from '@/actions/mansi-auto-blog';
import { FAQItem, MANSI_KNOWLEDGE_VAULT } from '@/data/mansi-intel';

export default function MansiKnowledgeHub() {
    const router = useRouter();
    const [faqs, setFaqs] = useState<FAQItem[]>([]);
    const [todayStr, setTodayStr] = useState('');
    const [bloggingId, setBloggingId] = useState<string | null>(null);
    const [errorId, setErrorId] = useState<string | null>(null);

    useEffect(() => {
        const now = new Date();
        const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setTodayStr(now.toLocaleDateString('en-US', options));

        const start = new Date(now.getFullYear(), 0, 0);
        const diff = now.getTime() - start.getTime() + (start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000;
        const oneDay = 1000 * 60 * 60 * 24;
        const dayOfYear = Math.floor(diff / oneDay);

        const totalPages = Math.max(1, Math.floor(MANSI_KNOWLEDGE_VAULT.length / 5));
        const pageIndex = dayOfYear % totalPages;
        const startIndex = pageIndex * 5;

        setFaqs(MANSI_KNOWLEDGE_VAULT.slice(startIndex, startIndex + 5));
    }, []);

    const showError = (id: string) => {
        setErrorId(id);
        setTimeout(() => setErrorId(null), 5000);
    };

    const handleBoost = async (item: FAQItem) => {
        if (bloggingId) return;
        setBloggingId(item.id);
        setErrorId(null);

        try {
            const res = await generateTrendingBlog(`Write an engineering blog answering: ${item.question}`);
            if (res.success && res.slug) {
                router.push(`/blog/${res.slug}`);
            } else {
                showError(item.id);
                setBloggingId(null);
            }
        } catch {
            showError(item.id);
            setBloggingId(null);
        }
    };

    return (
        <section id="mansi-knowledge-hub" className="relative w-full overflow-hidden py-16 px-4 md:px-8 border-t border-[#1a1a1a]">
            <div className="max-w-6xl mx-auto">
                <div className="mb-12 text-center md:text-left">
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl uppercase text-white" style={{ fontFamily: 'var(--font-display)' }}>
                        Mansi&apos;s Daily Intel{' '}
                        {todayStr && <span className="text-[#00d1ff] block sm:inline mt-1 sm:mt-0 text-xl md:text-2xl font-mono">· {todayStr}</span>}
                    </h2>
                    <p className="mt-3 text-gray-400 max-w-2xl text-sm md:text-base">
                        Daily technical notes tuned for Ahmedabad heat and road conditions. Demand a full engineering write-up on any card below.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {faqs.map((item: FAQItem) => (
                        <div
                            key={item.id}
                            className="bg-[#0a0a0a] border border-[#262626] rounded-2xl p-6 hover:border-[#ff5e1a]/50 transition-colors flex flex-col h-full"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-xs font-mono text-[#ff8a3d] border border-[#ff8a3d]/30 bg-[#ff8a3d]/10 px-3 py-1 rounded-lg">
                                    {item.category}
                                </span>
                                <Wrench size={16} className="text-gray-500" />
                            </div>

                            <h3 className="text-lg font-bold text-white mb-3 leading-snug">
                                {item.question}
                            </h3>

                            <p className="text-gray-400 text-sm leading-relaxed mb-6 flex-grow">
                                {item.answer}
                            </p>

                            {errorId === item.id && (
                                <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span>Could not generate article right now. Please try again.</span>
                                </div>
                            )}

                            <div className="mt-auto pt-4 border-t border-[#222]">
                                <button
                                    type="button"
                                    onClick={() => handleBoost(item)}
                                    disabled={bloggingId === item.id}
                                    className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] ${
                                        bloggingId === item.id
                                            ? 'bg-transparent border border-[#00d1ff] text-[#00d1ff] cursor-wait'
                                            : errorId === item.id
                                                ? 'bg-red-500/10 border border-red-500/40 text-red-400 hover:bg-red-500/20'
                                                : 'bg-[#151515] hover:bg-[#ff5e1a] text-gray-200 hover:text-black border border-[#2a2a2a]'
                                    }`}
                                >
                                    {bloggingId === item.id ? (
                                        <>
                                            <span className="h-3.5 w-3.5 rounded-full border-2 border-[#00d1ff] border-t-transparent animate-spin" />
                                            <span>Drafting technical guide...</span>
                                        </>
                                    ) : errorId === item.id ? (
                                        <>
                                            <RotateCcw size={14} />
                                            <span>Retry article</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Read deep-dive guide</span>
                                            <ArrowRight size={14} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
