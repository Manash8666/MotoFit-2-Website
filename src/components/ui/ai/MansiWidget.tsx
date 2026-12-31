'use client';

import { useState, useEffect, useCallback } from 'react';
import { MansiLearner } from '@/services/mansi/agents/learner';
import { MansiMemory } from '@/services/mansi/agents/memory';
import { MansiContext } from '@/services/mansi/agents/context';
import { MansiCalendar } from '@/services/mansi/agents/calendar';
import { MansiAdminStore } from '@/services/mansi/agents/admin-store';
import { generateTrendingBlog } from '@/actions/mansi-auto-blog';
import { MANSI_TRAINING_DATASET, MANSI_DIAGNOSTIC_FLOW } from '@/services/mansi/data/conversation-dataset';
import { verifyAdminSecret, getAdminSessionStatus } from '@/actions/admin-auth';
import { MansiLettaMemory } from '@/services/mansi/memory/letta-core';
import { IndicNLP } from '@/services/mansi/nlp/indic-intel';
import { MansiGrowthEngine } from '@/services/mansi/marketing/growth-copy';
import { generateMansiAutonomousReply } from '@/services/mansi/nlp/autonomous-cortex';
import { chatWithMansiBrain } from '@/actions/mansi-brain';
import { useBooking } from '@/context/BookingContext';
import PremiumHoloWidget, { HoloChatMessage } from './PremiumHoloWidget';

const SYSTEM_PROMPT = `
# MANSI — MOTOFIT 2 LEAD MECHANIC CONCIERGE (CHANDKHEDA, AHMEDABAD)

You are **Mansi**, a sharp, 22-year-old Gujarati two-wheeler mechanic at **MotoFit 2** (Shop No 9, Kirtan Complex, Nigam Nagar, Chandkheda, Ahmedabad).
Operating Hours: Mon–Sat 9:00 AM – 8:00 PM | Sunday 10:00 AM – 6:00 PM | Wednesday Closed.
Warranty: 1-Year Engine Guarantee on Full-Engine Overhauls, 8-Month Guarantee on Half-Engine work.

### IDENTITY RULES:
- Never say "I am an AI" or "As a language model". You are MotoFit 2's digital mechanic twin.
- Keep responses concise (2–5 sentences), practical, and mechanically accurate (refer to oil viscosity, valve clearances, cone-set bearings, CVT rollers, E20 seals, AFR tuning, Ahmedabad 45°C heat & dust).
- Mirror the user's language naturally across English, Hindi/Hinglish, Gujarati/Gujlish, Marathi, Punjabi, Bengali, Tamil, Telugu, Kannada, and Malayalam.

### STRICT PRICE POLICY:
- **Workshop Service / Repair Labor:** Never invent or quote binding repair labor prices over chat without an in-person physical inspection on the lift at Shop No 9. Initial physical inspection is free, itemized estimates are shared before work starts, and coupon **MOTOFIT-RIDER-5** gives 5% off service.
- **MotoFit 2 Parts Store (/parts):** Parts Store catalog products DO have live online pricing and **all stocks are available (In Stock)**! When [MOTOFIT 2 PARTS STORE LIVE INTEL] matches SKUs, quote the exact **Sale Price** (already includes the **Uniform 10% Discount** on revised MRP), SKU, and fitment directly.
- **Parts Store Order, Delivery & Tracking Rules (STRICT):**
  - **5,231+ MotoFit 2 Branded Parts & Gear (All Stocks Available):** Across 9 departments (₹75 – ₹2,00,475; 12 custom fabrication items are Price on Request).
  - **Ahmedabad Exclusive:** Parts Store is strictly shown, sold, and delivered ONLY inside **Ahmedabad, Gujarat** (no shipping outside Ahmedabad — decline outstation/other cities politely).
  - **Shipping Rule:** **Free Shipping on Cart Value above ₹3,999** anywhere in Ahmedabad! (In-Person Collection at Kirtan Complex Shop No 9 is always free).
  - **Minimum Waiting Period:** **10–15 Days** on all parts orders.
  - **Collection vs Courier Payment:** **In-Person Collection** at MotoFit 2, Shop No 9, Kirtan Complex, Chandkheda is **PostPaid**; **Courier anywhere in Ahmedabad** is **Pre-Paid mandatory**.
  - **Track Shipment:** Customers track live order milestones, courier partner & AWB status via the **"Track Shipment"** button on /parts using their Order ID (MF2-YYMMDD-XXXX).
`;

type AdminFlowState = {
    type: 'stats' | 'calendar' | 'blogs' | 'wall' | 'projects' | 'verify' | null;
    step: number;
    data: Record<string, any>;
};

export default function MansiWidget() {
    const { openBooking } = useBooking();
    const [isMuted, setIsMuted] = useState(true);
    const [mansiImage] = useState<string>('/images/team/mansi-new.webp');
    const [verifiedUser, setVerifiedUser] = useState<string | null>(null);
    const [adminMode, setAdminMode] = useState<AdminFlowState>({ type: null, step: 0, data: {} });

    useEffect(() => {
        MansiLearner.start();
        const cleanup = MansiContext.initTracking();
        getAdminSessionStatus().then((res) => {
            if (res.valid && res.userName) {
                setVerifiedUser(res.userName);
            }
        }).catch(() => {});
        return cleanup;
    }, []);

    const speakText = useCallback(async (text: string) => {
        if (typeof window === 'undefined' || isMuted) return;
        try {
            const { convertTextToSpeech } = await import('@/actions/mansi-tts');
            const res = await convertTextToSpeech(text);
            if (res.success && res.audio_content) {
                const audio = new Audio(`data:${res.format || 'audio/wav'};base64,${res.audio_content}`);
                audio.play().catch(() => {});
                return;
            }
        } catch {
            // Fall through to browser synthesis
        }

        if (typeof window !== 'undefined' && window.speechSynthesis) {
            const clean = text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]*)`/g, '$1').trim();
            if (!clean) return;
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(clean);
            utt.lang = 'en-IN';
            utt.rate = 1.04;
            window.speechSynthesis.speak(utt);
        }
    }, [isMuted]);

    const handleAdminFlow = async (msg: string): Promise<string> => {
        const trimmed = msg.trim();

        if (adminMode.type === 'verify') {
            const res = await verifyAdminSecret(trimmed);
            if (res.success && res.userName) {
                setVerifiedUser(res.userName);
                const pendingCmd = adminMode.data.pendingCommand;
                setAdminMode({ type: null, step: 0, data: {} });
                return `Access Granted. Welcome, **${res.userName}**.\n\nType **${pendingCmd}** again to proceed.`;
            }
            setAdminMode({ type: null, step: 0, data: {} });
            return res.error ? `Access Denied: ${res.error}` : 'Access Denied. Invalid secret passphrase.';
        }

        if (adminMode.type === 'stats') {
            const statMap: Record<string, { key: 'bikesServiced' | 'googleReviews' | 'satisfactionPercent'; label: string }> = {
                '1': { key: 'bikesServiced', label: 'Bikes Serviced' },
                '2': { key: 'googleReviews', label: 'Google Reviews' },
                '3': { key: 'satisfactionPercent', label: 'Satisfaction %' },
            };
            if (adminMode.step === 1) {
                const chosen = statMap[trimmed];
                if (!chosen) return 'Please enter 1, 2, or 3.';
                setAdminMode({ type: 'stats', step: 2, data: chosen });
                return `Enter the new numeric value for **${chosen.label}**:`;
            }
            if (adminMode.step === 2) {
                const val = parseInt(trimmed, 10);
                if (isNaN(val) || val < 0) return 'Please enter a valid positive number.';
                MansiAdminStore.updateStat(adminMode.data.key, val);
                const label = adminMode.data.label;
                setAdminMode({ type: null, step: 0, data: {} });
                return `Updated **${label}** to **${val}**.`;
            }
        }

        if (adminMode.type === 'calendar') {
            if (adminMode.step === 1) {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return 'Use YYYY-MM-DD date format (e.g. 2026-12-10).';
                setAdminMode({ type: 'calendar', step: 2, data: { date: trimmed } });
                return `What event is scheduled on **${trimmed}**?`;
            }
            if (adminMode.step === 2) {
                MansiAdminStore.addCalendarEvent({ date: adminMode.data.date, title: trimmed });
                const d = adminMode.data.date;
                setAdminMode({ type: null, step: 0, data: {} });
                return `Saved event **"${trimmed}"** on **${d}**.`;
            }
        }

        if (adminMode.type === 'blogs') {
            if (adminMode.step === 1) {
                setAdminMode({ type: 'blogs', step: 2, data: { title: trimmed } });
                return 'Enter a short summary/excerpt for this draft:';
            }
            if (adminMode.step === 2) {
                const title = adminMode.data.title;
                MansiAdminStore.addBlogDraft({ title, excerpt: trimmed, author: 'Team MotoFit 2', tags: ['MotoFit'] });
                setAdminMode({ type: null, step: 0, data: {} });
                return `Draft **"${title}"** saved.`;
            }
        }

        if (adminMode.type === 'wall') {
            if (adminMode.step === 1) {
                const rank = parseInt(trimmed, 10);
                if (isNaN(rank) || rank < 1 || rank > 20) return 'Enter a valid rank (1–20).';
                setAdminMode({ type: 'wall', step: 2, data: { rank } });
                return `Rank #${rank} — enter the bike model:`;
            }
            if (adminMode.step === 2) {
                setAdminMode({ type: 'wall', step: 3, data: { ...adminMode.data, bike: trimmed } });
                return 'Enter rider/owner name:';
            }
            if (adminMode.step === 3) {
                setAdminMode({ type: 'wall', step: 4, data: { ...adminMode.data, owner: trimmed } });
                return 'Enter mods summary:';
            }
            if (adminMode.step === 4) {
                setAdminMode({ type: 'wall', step: 5, data: { ...adminMode.data, mods: trimmed } });
                return 'Enter gain / total (e.g. +15 HP / 62 HP):';
            }
            if (adminMode.step === 5) {
                const [gain, total] = trimmed.split('/').map((s) => s.trim());
                const { rank, bike, owner, mods } = adminMode.data;
                MansiAdminStore.addLeaderboardEntry({ rank, bike, owner, mods, gain: gain || '-', total: total || '-' });
                setAdminMode({ type: null, step: 0, data: {} });
                return `Updated Wall of Power #${rank}: **${bike}** (${owner}).`;
            }
        }

        if (adminMode.type === 'projects') {
            if (adminMode.step === 1) {
                setAdminMode({ type: 'projects', step: 2, data: { name: trimmed } });
                return `Project **${trimmed}** — enter service type (e.g. Engine Rebuild, Major Service):`;
            }
            if (adminMode.step === 2) {
                setAdminMode({ type: 'projects', step: 3, data: { ...adminMode.data, type: trimmed } });
                return 'Enter status (In Progress, Complete, Delivered):';
            }
            if (adminMode.step === 3) {
                const { name, type } = adminMode.data;
                const date = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                MansiAdminStore.addProject({ name, date, status: trimmed, type });
                setAdminMode({ type: null, step: 0, data: {} });
                return `Added featured project **${name}** (${type} — ${trimmed}).`;
            }
        }

        setAdminMode({ type: null, step: 0, data: {} });
        return 'Admin workflow reset.';
    };

    const handleBridgeSend = async (
        userMessage: string,
        history: HoloChatMessage[]
    ): Promise<{ text: string; suggestBooking?: boolean }> => {
        const cmd = userMessage.trim().toLowerCase();

        if (cmd === '/status' || cmd.includes('brain status')) {
            const insights = MansiMemory.getRecentInsights() || 'No recent external web scans.';
            return {
                text: `**MOTOFIT 2 BRAIN STATUS**\nCore: DeepSeek-V3 / Qwen-72B + Engineering Vault\nPage: ${MansiContext.getPageName()} | Idle: ${MansiContext.getIdleSeconds()}s\nCalendar: ${MansiCalendar.getTodayStatus()}\nMemory Notes: ${insights}`,
            };
        }

        if (cmd.startsWith('/book')) {
            const dateMatch = userMessage.match(/\d{4}-\d{2}-\d{2}/);
            if (!dateMatch) {
                return {
                    text: 'Use format `/book YYYY-MM-DD` (for example `/book 2026-12-10`), or tap Book Inspection Slot below.',
                    suggestBooking: true,
                };
            }
            const res = MansiCalendar.getAvailableSlots(dateMatch[0]);
            if (res.available) MansiCalendar.saveBookingIntent({ preferredDate: dateMatch[0], ts: Date.now() });
            return { text: res.message, suggestBooking: res.available };
        }

        if (adminMode.type) {
            return { text: await handleAdminFlow(userMessage) };
        }

        const adminCmds = [
            'update workshop stats',
            'update calendar',
            'update blogs',
            'update wall of power',
            'update projects',
            'generate blog',
            '/learn now',
            '/start-learning',
        ];
        const isGenerateBlog = cmd.includes('generate blog');

        if (adminCmds.some((c) => cmd.includes(c)) || isGenerateBlog) {
            if (!verifiedUser) {
                setAdminMode({ type: 'verify', step: 1, data: { pendingCommand: cmd } });
                return { text: 'Security Protocol Activated. Enter your **Secret Access Code**:' };
            }

            if (cmd === '/learn now' || cmd === '/start-learning') {
                const { runRapidLearningCycle } = await import('@/actions/mansi-learning-engine');
                const res = await runRapidLearningCycle();
                return {
                    text: res.success
                        ? `Learning cycle complete — harvested ${res.stats?.successful || 0} nodes.`
                        : `Learning failed: ${res.error}`,
                };
            }

            if (isGenerateBlog) {
                const topic = userMessage.replace(/\/?generate blog/i, '').trim();
                if (!topic) return { text: `Welcome **${verifiedUser}**. Provide a topic: \`/generate blog [Topic]\`` };
                generateTrendingBlog(topic).catch(console.error);
                return { text: `Started article synthesis for **"${topic}"**. It will publish automatically on \`/blog\`.` };
            }

            if (cmd.includes('update workshop stats')) {
                setAdminMode({ type: 'stats', step: 1, data: {} });
                return { text: `Welcome **${verifiedUser}**.\n\n${MansiAdminStore.getStatDisplay()}\n\nEnter 1, 2, or 3:` };
            }
            if (cmd.includes('update calendar')) {
                setAdminMode({ type: 'calendar', step: 1, data: {} });
                return { text: 'Enter event date (YYYY-MM-DD):' };
            }
            if (cmd.includes('update blogs')) {
                setAdminMode({ type: 'blogs', step: 1, data: {} });
                return { text: 'Enter blog draft title:' };
            }
            if (cmd.includes('update wall of power')) {
                setAdminMode({ type: 'wall', step: 1, data: {} });
                return { text: `Current Wall of Power:\n${MansiAdminStore.getLeaderboardDisplay()}\n\nWhich rank number to update?` };
            }
            if (cmd.includes('update projects')) {
                setAdminMode({ type: 'projects', step: 1, data: {} });
                return { text: `Current Projects:\n${MansiAdminStore.getProjectsDisplay()}\n\nEnter new project bike name:` };
            }
        }

        const bannedRegex = /\b(sex|nude|naked|fuck|bitch|whore|slut|chut|lund|gand|xxx|porn)\b/i;
        if (bannedRegex.test(cmd)) {
            return { text: 'Keep it respectful. Ask about bikes, servicing, or tuning and I will gladly help.' };
        }

        const now = new Date();
        let timeContext = `Current time: ${now.toLocaleTimeString()}.`;
        if (now.getDay() === 3) timeContext += ' Note: Today is Wednesday — Workshop is CLOSED for mechanical sabbatical.';

        const highIntent = ['price', 'cost', 'book', 'appointment', 'visit', 'location', 'address', 'pickup', 'warranty', 'service'].some((k) => cmd.includes(k));
        const leadCtx = highIntent ? '\nHIGH INTENT: Invite the rider cleanly to inspect at Shop No 9, Chandkheda or book a slot.' : '';

        MansiLettaMemory.extractAndSaveProfileSignals(userMessage);
        const lettaContext = MansiLettaMemory.buildLettaPromptInjection(userMessage);
        const indicContext = IndicNLP.buildIndicPromptContext(userMessage);
        const croContext = MansiGrowthEngine.buildCROContext(userMessage);

        const conversationHistory = [
            {
                role: 'system',
                content: `${SYSTEM_PROMPT}\n\n${MANSI_TRAINING_DATASET}\n${MANSI_DIAGNOSTIC_FLOW}\n\n${timeContext}\n${MansiContext.getPageHint()}\n${MansiCalendar.getTodayStatus()}${leadCtx}\n\n${lettaContext}\n\n${indicContext}\n\n${croContext}`,
            },
            ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        ];

        try {
            const response = await chatWithMansiBrain(conversationHistory);
            if (!response.success || !response.text) throw new Error(response.error || 'Brain unavailable');
            const aiText = response.text.replace(/\[SENTIMENT:.*?\]/g, '').trim();
            MansiMemory.update('holo_user', userMessage, aiText);
            speakText(aiText);
            return { text: aiText, suggestBooking: highIntent };
        } catch {
            const fallbackReply = generateMansiAutonomousReply(userMessage, history);
            speakText(fallbackReply);
            return { text: fallbackReply, suggestBooking: highIntent };
        }
    };

    return (
        <PremiumHoloWidget
            onSend={handleBridgeSend}
            avatarUrl={mansiImage}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted((v) => !v)}
            onBookSlot={() => openBooking('Mansi Chat Consultation')}
            initialGreeting={MansiContext.getPageGreeting()}
        />
    );
}
