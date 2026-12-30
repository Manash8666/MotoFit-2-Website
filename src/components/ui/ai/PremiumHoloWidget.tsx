'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Mic, MicOff, Volume2, VolumeX, RotateCcw, X, Send, Calendar } from 'lucide-react';
import { generateMansiAutonomousReply } from '@/services/mansi/nlp/autonomous-cortex';

export interface HoloChatMessage {
    role: 'user' | 'assistant';
    content: string;
    showBookAction?: boolean;
}

interface PremiumHoloWidgetProps {
    onSend: (message: string, history: HoloChatMessage[]) => Promise<{ text: string; suggestBooking?: boolean }>;
    initialGreeting?: string;
    isMuted?: boolean;
    onToggleMute?: () => void;
    onBookSlot?: () => void;
    avatarUrl?: string;
}

const SESSION_STORAGE_KEY = 'motofit_mansi_chat_v1';

const QUICK_PROMPTS = [
    { label: 'Parts & 10% Off', query: 'Tell me about MotoFit 2 Parts Store pricing, delivery and waiting period' },
    { label: 'Track Shipment', query: 'How do I track my MotoFit 2 parts order or shipment?' },
    { label: 'Engine / Sound Issue', query: 'My bike has tapping noise and pickup feels low' },
    { label: 'Timings & Address', query: 'Where is MotoFit 2 located and what are timings?' },
];

function sanitizeText(text: string): string {
    return text
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/<img[^>]*>/gi, '')
        .replace(/<[^>]+>/g, '')
        .replace(/https?:\/\/[^\s]+\.(?:jpg|jpeg|png|gif|webp|svg)[^\s]*/gi, '')
        .trim();
}

/**
 * Safely renders inline **bold** segments and line breaks as React JSX nodes (no innerHTML).
 */
function renderFormattedContent(raw: string): React.ReactNode {
    const clean = sanitizeText(raw);
    const lines = clean.split('\n');

    return lines.map((line, lineIdx) => {
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return (
            <React.Fragment key={lineIdx}>
                {parts.map((part, partIdx) => {
                    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
                        return (
                            <strong key={partIdx} className="font-semibold text-white">
                                {part.slice(2, -2)}
                            </strong>
                        );
                    }
                    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                        return (
                            <code key={partIdx} className="px-1 py-0.5 rounded bg-black/50 text-[#00d1ff] font-mono text-[11px]">
                                {part.slice(1, -1)}
                            </code>
                        );
                    }
                    return <React.Fragment key={partIdx}>{part}</React.Fragment>;
                })}
                {lineIdx < lines.length - 1 && <br />}
            </React.Fragment>
        );
    });
}

export default function PremiumHoloWidget({
    onSend,
    initialGreeting = "Oye! Kem cho? Mansi here at MotoFit 2 Chandkheda. Tell me your bike model and issue.",
    isMuted = true,
    onToggleMute,
    onBookSlot,
    avatarUrl = '/images/team/mansi-new.webp',
}: PremiumHoloWidgetProps) {
    const [isActive, setIsActive] = useState(false);
    const [messages, setMessages] = useState<HoloChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [statusText, setStatusText] = useState('BAY ONLINE');
    const chatEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const hydratedRef = useRef(false);

    // Hydrate chat session across page transitions
    useEffect(() => {
        if (hydratedRef.current) return;
        hydratedRef.current = true;
        try {
            const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setMessages(parsed.slice(-30));
                    return;
                }
            }
        } catch {
            // Safe ignore
        }
    }, []);

    // Persist messages to sessionStorage
    useEffect(() => {
        if (messages.length === 0) return;
        try {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
        } catch {
            // Safe ignore
        }
    }, [messages]);

    // External trigger support (e.g. from "Chat with Mansi" buttons on pages)
    useEffect(() => {
        const handleOpenEvent = () => setIsActive(true);
        window.addEventListener('open-mansi-chat', handleOpenEvent);
        return () => window.removeEventListener('open-mansi-chat', handleOpenEvent);
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    useEffect(() => {
        if (isActive) {
            const timer = setTimeout(() => inputRef.current?.focus(), 250);
            if (messages.length === 0) {
                setMessages([{ role: 'assistant', content: initialGreeting }]);
            }
            return () => clearTimeout(timer);
        }
    }, [isActive, initialGreeting, messages.length]);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isActive) setIsActive(false);
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isActive]);

    const sendText = async (rawText: string) => {
        const text = rawText.trim();
        if (!text || isLoading) return;

        const userMsg: HoloChatMessage = { role: 'user', content: text };
        const nextHistory = [...messages, userMsg];
        setMessages(nextHistory);
        setInput('');
        setIsLoading(true);
        setStatusText('DIAGNOSING...');

        try {
            const res = await onSend(text, nextHistory);
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: res.text,
                    showBookAction: Boolean(res.suggestBooking),
                },
            ]);
            setStatusText('BAY ONLINE');
        } catch {
            const autoReply = generateMansiAutonomousReply(text, nextHistory);
            setMessages((prev) => [...prev, { role: 'assistant', content: autoReply }]);
            setStatusText('BAY ONLINE');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = () => sendText(input);

    const handleClearChat = () => {
        const fresh: HoloChatMessage[] = [{ role: 'assistant', content: initialGreeting }];
        setMessages(fresh);
        try {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(fresh));
        } catch {
            // Safe ignore
        }
    };

    const handleVoiceInput = () => {
        if (typeof window === 'undefined' || isListening) return;
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setMessages((prev) => [
                ...prev,
                { role: 'assistant', content: 'Voice input requires Chrome or Edge mic support. Please type your bike question below.' },
            ]);
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);
        recognition.onresult = (event: any) => {
            const transcript = event?.results?.[0]?.[0]?.transcript;
            if (transcript) {
                sendText(transcript);
            }
        };

        try {
            recognition.start();
        } catch {
            setIsListening(false);
        }
    };

    return (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90] flex flex-col items-end gap-3 pointer-events-none">
            {/* Chat Window */}
            {isActive && (
                <div
                    role="dialog"
                    aria-label="Chat with Mansi — MotoFit 2 Lead Mechanic Concierge"
                    className="pointer-events-auto w-[calc(100vw-2rem)] sm:w-[370px] max-h-[82dvh] rounded-2xl overflow-hidden border border-[#00d1ff]/30 bg-[#070a0d] shadow-2xl flex flex-col"
                >
                    {/* Header with Mansi Identity & Action Controls */}
                    <div className="relative flex items-center justify-between px-4 py-3 bg-[#0c1218] border-b border-white/10">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#00d1ff]/60 bg-[#05080b] shrink-0">
                                <Image
                                    src={avatarUrl}
                                    alt="Mansi — MotoFit 2"
                                    fill
                                    sizes="44px"
                                    priority
                                    className="object-cover object-top"
                                />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-sm font-bold text-white tracking-wide truncate">
                                        Mansi
                                    </h2>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00d1ff]/10 border border-[#00d1ff]/30 text-[10px] font-mono text-[#00d1ff]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" aria-hidden="true" />
                                        {statusText}
                                    </span>
                                </div>
                                <p className="text-[11px] font-mono text-gray-400 truncate">
                                    MotoFit 2 Workshop · Chandkheda
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                            {onToggleMute && (
                                <button
                                    type="button"
                                    onClick={onToggleMute}
                                    aria-label={isMuted ? 'Enable voice responses' : 'Mute voice responses'}
                                    title={isMuted ? 'Enable voice responses' : 'Mute voice responses'}
                                    className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                                >
                                    {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} className="text-[#00d1ff]" />}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={handleClearChat}
                                aria-label="Reset conversation"
                                title="Reset conversation"
                                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                            >
                                <RotateCcw size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsActive(false)}
                                aria-label="Close chat"
                                title="Close chat (Esc)"
                                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Quick Topic Chips (shown on fresh chat) */}
                    {messages.length <= 1 && (
                        <div className="px-3.5 py-2.5 bg-[#090e13] border-b border-white/5 flex flex-wrap gap-1.5">
                            {QUICK_PROMPTS.map((chip) => (
                                <button
                                    key={chip.label}
                                    type="button"
                                    onClick={() => sendText(chip.query)}
                                    className="px-2.5 py-1 rounded-lg bg-[#111922] border border-[#00d1ff]/20 text-[11px] font-mono text-gray-300 hover:text-white hover:border-[#ff5e1a]/60 hover:bg-[#ff5e1a]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                >
                                    {chip.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Message Thread */}
                    <div className="flex-1 min-h-[240px] max-h-[340px] overflow-y-auto p-3.5 space-y-3 bg-[#06090c]">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                            >
                                <div
                                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed font-sans break-words ${
                                        msg.role === 'assistant'
                                            ? 'bg-[#0e1720] border border-[#00d1ff]/25 text-gray-200 rounded-bl-sm'
                                            : 'bg-[#ff5e1a]/15 border border-[#ff5e1a]/40 text-white rounded-br-sm'
                                    }`}
                                >
                                    {renderFormattedContent(msg.content)}
                                </div>

                                {msg.role === 'assistant' && msg.showBookAction && onBookSlot && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsActive(false);
                                            onBookSlot();
                                        }}
                                        className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ff5e1a] text-black text-xs font-semibold hover:bg-[#ff7438] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                    >
                                        <Calendar size={13} />
                                        <span>Book Inspection Slot</span>
                                    </button>
                                )}
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex items-start">
                                <div className="px-3.5 py-2.5 rounded-xl rounded-bl-sm bg-[#0e1720] border border-[#00d1ff]/25 flex items-center gap-1.5" aria-label="Mansi is typing">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00d1ff] animate-bounce" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00d1ff] animate-bounce [animation-delay:0.15s]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00d1ff] animate-bounce [animation-delay:0.3s]" />
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Composer Row */}
                    <div className="p-2.5 bg-[#0a0f14] border-t border-white/10 flex items-center gap-2">
                        <label htmlFor="mansi-chat-input" className="sr-only">
                            Ask Mansi about your motorcycle or scooter
                        </label>
                        <button
                            type="button"
                            onClick={handleVoiceInput}
                            aria-label={isListening ? 'Listening to voice input' : 'Speak your question'}
                            title="Voice input"
                            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff] ${
                                isListening
                                    ? 'bg-[#ff5e1a]/20 border-[#ff5e1a] text-[#ff5e1a]'
                                    : 'bg-[#101820] border-white/10 text-gray-400 hover:text-white hover:border-[#00d1ff]/50'
                            }`}
                        >
                            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                        </button>
                        <input
                            id="mansi-chat-input"
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Ask in English, Hindi, Gujarati, Marathi..."
                            autoComplete="off"
                            className="flex-1 min-w-0 bg-[#101820] border border-white/15 rounded-xl px-3.5 py-2 text-base sm:text-[13px] text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff] focus-visible:border-[#00d1ff]"
                        />
                        <button
                            type="button"
                            onClick={handleSend}
                            disabled={isLoading || !input.trim()}
                            aria-label="Send message"
                            className="w-10 h-10 rounded-xl bg-[#00d1ff] text-black flex items-center justify-center hover:bg-[#33dcff] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Launcher Button */}
            <button
                type="button"
                onClick={() => setIsActive((v) => !v)}
                aria-label={isActive ? 'Close Mansi chat' : 'Chat with Mansi'}
                aria-expanded={isActive}
                className="pointer-events-auto group relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[#00d1ff] bg-[#0a1219] flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
            >
                {!isActive ? (
                    <div className="relative w-full h-full rounded-full overflow-hidden">
                        <Image
                            src={avatarUrl}
                            alt="Chat with Mansi"
                            fill
                            sizes="64px"
                            priority
                            className="object-cover object-top"
                        />
                        <span
                            className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-[#22c55e] border-2 border-[#0a1219]"
                            aria-hidden="true"
                        />
                    </div>
                ) : (
                    <X size={22} className="text-[#00d1ff]" />
                )}
            </button>
        </div>
    );
}
