'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { submitContactForm } from '@/actions/contact';
import { GlassButton } from '@/components/ui/buttons/GlassButton';

interface ContactModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleSubmit = async (formData: FormData) => {
        setStatus('submitting');
        setErrorMessage('');
        try {
            const result = await submitContactForm(formData);
            if (result.success) {
                setStatus('success');
            } else {
                setStatus('error');
                setErrorMessage(result.message || 'Could not submit request. Please try again.');
            }
        } catch {
            setStatus('error');
            setErrorMessage('Network error while submitting. Please try WhatsApp (+91 72596 25881).');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] grid place-items-center p-4 overflow-y-auto"
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Workshop service inquiry form"
                        initial={{ scale: 0.96, opacity: 0, y: 12 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.96, opacity: 0, y: 12 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-lg bg-[#0a0a0a] border border-[#2a2a2a] rounded-2xl relative overflow-hidden shadow-2xl"
                    >
                        <div className="h-1 w-full bg-[#ff5e1a]" />
                        <div className="absolute top-2 right-2 z-10">
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close contact dialog"
                                className="p-2 text-gray-400 hover:text-white rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 sm:p-8">
                            {status === 'success' ? (
                                <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
                                    <div className="w-14 h-14 rounded-full bg-[#22c55e]/15 flex items-center justify-center text-[#22c55e]">
                                        <CheckCircle size={28} />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white uppercase">Request Received</h3>
                                    <p className="text-gray-300 text-sm max-w-sm">
                                        Our Chandkheda workshop team will review your bike details and reach out shortly.
                                    </p>
                                    <GlassButton onClick={onClose} variant="industrial" className="mt-4">
                                        Done
                                    </GlassButton>
                                </div>
                            ) : (
                                <>
                                    <h2 className="text-2xl font-bold text-white uppercase mb-1">Request Service Estimate</h2>
                                    <p className="text-gray-400 text-sm mb-6">
                                        Share your bike model and issue below.
                                    </p>

                                    <form action={handleSubmit} className="space-y-4">
                                        <div className="space-y-1.5">
                                            <label htmlFor="contact-name" className="block text-xs font-mono text-[#ff5e1a]">
                                                Your Name
                                            </label>
                                            <input
                                                id="contact-name"
                                                name="name"
                                                type="text"
                                                autoComplete="name"
                                                required
                                                placeholder="Full name"
                                                className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg p-3 text-base sm:text-sm text-white focus-visible:border-[#ff5e1a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] placeholder:text-gray-500"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="contact-email" className="block text-xs font-mono text-[#ff5e1a]">
                                                Email Address
                                            </label>
                                            <input
                                                id="contact-email"
                                                name="email"
                                                type="email"
                                                autoComplete="email"
                                                required
                                                placeholder="you@example.com"
                                                className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg p-3 text-base sm:text-sm text-white focus-visible:border-[#ff5e1a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] placeholder:text-gray-500"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="contact-bike" className="block text-xs font-mono text-[#00d1ff]">
                                                Motorcycle / Scooter Model
                                            </label>
                                            <input
                                                id="contact-bike"
                                                name="bike"
                                                type="text"
                                                placeholder="e.g. Royal Enfield Interceptor 650"
                                                className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg p-3 text-base sm:text-sm text-white focus-visible:border-[#00d1ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff] placeholder:text-gray-500"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label htmlFor="contact-message" className="block text-xs font-mono text-gray-300">
                                                Service / Issue Details
                                            </label>
                                            <textarea
                                                id="contact-message"
                                                name="message"
                                                required
                                                rows={3}
                                                placeholder="Describe what your machine needs..."
                                                className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg p-3 text-base sm:text-sm text-white focus-visible:border-[#ff5e1a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] placeholder:text-gray-500 resize-none"
                                            />
                                        </div>

                                        {status === 'error' && (
                                            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/30 p-3 rounded-lg">
                                                <AlertCircle size={16} className="shrink-0" />
                                                <span>{errorMessage}</span>
                                            </div>
                                        )}

                                        <GlassButton
                                            type="submit"
                                            variant="orange"
                                            className="w-full justify-center"
                                            disabled={status === 'submitting'}
                                        >
                                            {status === 'submitting' ? (
                                                <>
                                                    <Loader2 className="animate-spin" size={16} />
                                                    <span>Sending...</span>
                                                </>
                                            ) : (
                                                'Send Service Request'
                                            )}
                                        </GlassButton>
                                    </form>
                                </>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
