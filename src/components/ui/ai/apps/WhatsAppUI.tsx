
// src/components/ui/ai/apps/WhatsAppUI.tsx
import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import { Send } from 'lucide-react';

interface Message {
    role: string;
    content: string;
}

interface WhatsAppUIProps {
    messages: Message[];
    input: string;
    setInput: (val: string) => void;
    onSend: () => void;
    isLoading: boolean;
    mansiImage?: string;
}

export function WhatsAppUI({ messages, input, setInput, onSend, isLoading, mansiImage }: WhatsAppUIProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [viewProfile, setViewProfile] = React.useState(false);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    return (
        <div className="flex flex-col h-full bg-[#0b141a] relative font-sans text-[#e9edef]">
            {/* WhatsApp Background - Persistent Wallpaper */}
            <div
                className="absolute inset-0 z-0 bg-cover bg-center transition-all duration-700 opacity-40 pointer-events-none"
                style={{ backgroundImage: `url('/images/reels/mansi-whatsapp-bg.jpg')` }}
            />
            {/* Dark Overlay for Readability */}
            <div className="absolute inset-0 z-0 bg-[#0b141a]/70 pointer-events-none" />

            {/* Header */}
            <div className="bg-[#202c33] p-3 flex items-center gap-3 z-10 shadow-md">
                <button type="button" aria-label="View Mansi WhatsApp profile" onClick={() => setViewProfile(true)} className="w-10 h-10 rounded-full overflow-hidden relative active:scale-95 transition-transform">
                    <Image src={mansiImage || "/images/reels/mansi-garage.png"} alt="Mansi" width={40} height={40} className="w-full h-full object-cover" />
                </button>
                <button type="button" className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00a884] rounded" onClick={() => setViewProfile(true)}>
                    <h3 className="font-bold text-sm text-[#e9edef]">Mansi</h3>
                    <p className="text-xs text-[#8696a0]">online</p>
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 z-10 custom-scrollbar pointer-events-auto overscroll-contain">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                            max-w-[80%] px-3 py-2 text-sm rounded-lg shadow-sm relative text-[#e9edef]
                            ${msg.role === 'user' ? 'bg-[#005c4b] rounded-tr-none' : 'bg-[#202c33] rounded-tl-none'}
                        `}>
                            {msg.content}
                            <span className="text-[10px] text-[#8696a0] block text-right mt-1 leading-none">
                                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-[#202c33] px-3 py-2 text-sm rounded-lg shadow-sm text-[#8696a0] italic">
                            typing...
                        </div>
                    </div>
                )}
                <div ref={scrollRef} />
            </div>

            {/* Input Area */}
            <div className="p-2 bg-[#202c33] flex items-center gap-2 z-10">
                <input
                    type="text"
                    aria-label="Message Mansi on WhatsApp"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onSend()}
                    placeholder="Type a message"
                    className="flex-1 bg-[#2a3942] text-[#e9edef] rounded-full px-4 py-2 text-base md:text-sm border border-transparent focus:border-[#00a884] focus:outline-none placeholder-[#8696a0]"
                />
                <button
                    type="button"
                    aria-label="Send message"
                    onClick={onSend}
                    disabled={!input.trim() || isLoading}
                    className="w-10 h-10 bg-[#00a884] rounded-full flex items-center justify-center text-white shadow-sm hover:scale-105 transition-transform disabled:opacity-50 disabled:grayscale"
                >
                    <Send size={18} />
                </button>
            </div>

            {/* Profile Picture Viewer Overlay */}
            {viewProfile && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mansi WhatsApp profile"
                    className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4"
                >
                    <button
                        type="button"
                        aria-label="Close profile preview"
                        onClick={() => setViewProfile(false)}
                        className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/10 text-white text-xs hover:bg-white/20"
                    >
                        Close
                    </button>
                    <div className="relative w-full aspect-square max-w-[300px] rounded-full overflow-hidden border-4 border-[#00a884] mb-4">
                        <Image src={mansiImage || "/images/reels/mansi-garage.png"} alt="Mansi Full" fill className="object-cover" />
                    </div>
                    <p className="text-[#e9edef] text-sm font-medium">Mansi</p>
                    <a
                        href="https://wa.me/916359635416"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#00a884] text-xs mt-1 hover:underline cursor-pointer"
                    >
                        ~ +91 63596 35416
                    </a>
                </div>
            )}
        </div>
    );
}
