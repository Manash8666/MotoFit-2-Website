
// src/components/ui/ai/ROGPhoneFrame.tsx
import React, { useState, useEffect } from 'react';
import { TimeLogic, AppMode } from '@/services/mansi/utils/time-logic';
import { WhatsAppUI } from './apps/WhatsAppUI';
import { InstagramUI } from './apps/InstagramUI';
import { X, Battery, Wifi, Signal, Volume2, VolumeX, MessageCircle, Camera } from 'lucide-react';

interface ROGPhoneFrameProps {
    isOpen: boolean;
    onClose: () => void;
    messages: any[];
    input: string;
    setInput: (val: string) => void;
    onSend: () => void;
    isLoading: boolean;
    mansiImage: string;
    isMuted: boolean;
    toggleMute: () => void;
}

export function ROGPhoneFrame({ isOpen, onClose, messages, input, setInput, onSend, isLoading, mansiImage, isMuted, toggleMute }: ROGPhoneFrameProps) {
    const [currentTime, setCurrentTime] = useState('');
    const [activeApp, setActiveApp] = useState<AppMode>('whatsapp'); // Default
    const [manualOverride, setManualOverride] = useState<AppMode | null>(null);

    // Clock & Auto-Switch Logic
    useEffect(() => {
        const updateTime = () => {
            setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

            // Auto-switch only if no manual override
            if (!manualOverride) {
                setActiveApp(TimeLogic.getCurrentApp());
            }
        };

        updateTime(); // Initial
        const interval = setInterval(updateTime, 60000); // Every minute
        return () => clearInterval(interval);
    }, [manualOverride]);

    const handleAppSwitch = (app: AppMode) => {
        setManualOverride(app);
        setActiveApp(app);
    };

    if (!isOpen) return null;

    return (
        // The ASUS ROG Phone 9 Shell - Widget Mode (Bottom Right)
        <div
            className="fixed bottom-24 right-4 md:right-6 z-50 w-[90vw] md:w-[380px] h-[min(800px,80vh)] bg-[#0f0c29] rounded-[40px] border-[3px] border-[#00c8ff] shadow-[0_0_40px_rgba(0,200,255,0.4)] overflow-hidden flex flex-col animate-in slide-in-from-bottom-10 fade-in duration-300 origin-bottom-right"
            style={{
                background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)'
            }}
        >
            {/* Status Bar */}
            <div className="h-8 bg-black/40 flex justify-between items-center px-4 text-white text-xs select-none z-20">
                <span className="font-mono text-[#00c8ff] font-bold">ROG 9 ULTIMATE</span>
                <div className="flex items-center gap-2">
                    <button onClick={toggleMute} className="hover:text-white transition-colors">
                        {isMuted ? <VolumeX size={12} className="text-gray-500" /> : <Volume2 size={12} className="text-[#00c8ff]" />}
                    </button>
                    <Wifi size={12} />
                    <Signal size={12} />
                    <span>{currentTime}</span>
                    <Battery size={12} />
                </div>
            </div>

            {/* Main App Container */}
            <div className="flex-1 overflow-hidden relative bg-black">
                {activeApp === 'whatsapp' ? (
                    <WhatsAppUI
                        messages={messages}
                        input={input}
                        setInput={setInput}
                        onSend={onSend}
                        isLoading={isLoading}
                        mansiImage={mansiImage}
                    />
                ) : (
                    <InstagramUI
                        messages={messages}
                        input={input}
                        setInput={setInput}
                        onSend={onSend}
                        isLoading={isLoading}
                        mansiImage={mansiImage}
                    />
                )}

                {/* Close Button (Floating) */}
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 z-50 bg-black/50 text-white rounded-full p-1 hover:bg-black/80 transition-colors"
                >
                    <X size={20} />
                </button>
            </div>

            {/* The Navigation Dock */}
            <div className="h-20 bg-black/40 backdrop-blur-md border-t border-white/10 flex items-center justify-center gap-8 z-20">
                <button
                    type="button"
                    aria-label="Switch to WhatsApp view"
                    onClick={() => handleAppSwitch('whatsapp')}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-colors duration-200 
                            ${activeApp === 'whatsapp' ? 'bg-[#25D366] text-black' : 'bg-white/10 hover:bg-white/20'}`}
                >
                    <MessageCircle size={22} />
                </button>

                <button
                    type="button"
                    aria-label="Switch to Instagram view"
                    onClick={() => handleAppSwitch('instagram')}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-colors duration-200 
                            ${activeApp === 'instagram' ? 'bg-[#E1306C]' : 'bg-white/10 hover:bg-white/20'}`}
                >
                    <Camera size={22} />
                </button>

                {/* Home Indicator */}
                <div className="absolute bottom-2 w-32 h-1 bg-white/20 rounded-full" />
            </div>
        </div>
    );
}
