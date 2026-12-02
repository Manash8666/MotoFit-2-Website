'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, MessageCircle, Bike, User, Zap, Wrench, Shield, Gauge, Droplet, Settings, MapPin, Navigation } from 'lucide-react';
import { useBooking } from '@/context/BookingContext';
import { GlassButton } from '@/components/ui/buttons/GlassButton';
import Image from 'next/image';

// ─── SERVICE CATEGORY SYSTEM ───────────────────────────────────
interface ServiceCategory {
    id: string;
    label: string;
    icon: React.ReactNode;
    color: string;
    header: string;
    subtitle: string;
    description: string;
}

const SERVICE_CATEGORIES: ServiceCategory[] = [
    {
        id: 'general', label: 'Service & Oil Change', icon: <Wrench size={14} />, color: '#ff5e1a',
        header: 'Service Protocol', subtitle: 'Periodic Maintenance & Fluids',
        description: 'Regular service or oil change. Please specify bike model and last service date if known.',
    },
    {
        id: 'accident', label: 'Accident Repair', icon: <Shield size={14} />, color: '#ff3366',
        header: 'Crash Recovery Protocol', subtitle: 'Damage Assessment & Restoration',
        description: 'Accident repair needed. Please assess damage and provide estimate.',
    },
    {
        id: 'parts', label: 'Spare Parts', icon: <Settings size={14} />, color: '#ffcc00',
        header: 'Parts Requisition', subtitle: 'Genuine Spares & Accessories',
        description: 'Inquiry for spare parts. Please list the specific parts or components needed.',
    },
    {
        id: 'custom', label: 'Custom Build', icon: <Settings size={14} />, color: '#c084fc',
        header: 'Build Configuration', subtitle: 'Custom Modification Request',
        description: 'Custom modification build. Please discuss options.',
    },
    {
        id: 'performance', label: 'Performance', icon: <Gauge size={14} />, color: '#00d1ff',
        header: 'Performance Protocol', subtitle: 'Upgrade & Tuning',
        description: 'Performance upgrade inquiry — ECU, exhaust, or other mods.',
    },
    {
        id: 'tyre', label: 'Tyre Change', icon: <Zap size={14} />, color: '#22c55e',
        header: 'Tyre Replacement', subtitle: 'Same-Day Fitment',
        description: 'Tyre replacement needed. Please specify tyre size if known.',
    },
];

function matchCategory(serviceType: string): ServiceCategory {
    const lower = serviceType.toLowerCase();
    if (lower.includes('accident') || lower.includes('crash') || lower.includes('damage') || lower.includes('insurance') || lower.includes('repair'))
        return SERVICE_CATEGORIES.find(c => c.id === 'accident')!;
    if (lower.includes('custom') || lower.includes('modification') || lower.includes('build') || lower.includes('mod'))
        return SERVICE_CATEGORIES.find(c => c.id === 'custom')!;
    if (lower.includes('performance') || lower.includes('ecu') || lower.includes('exhaust') || lower.includes('upgrade') || lower.includes('dyno'))
        return SERVICE_CATEGORIES.find(c => c.id === 'performance')!;
    if (lower.includes('tyre') || lower.includes('tire'))
        return SERVICE_CATEGORIES.find(c => c.id === 'tyre')!;
    if (lower.includes('part') || lower.includes('spare') || lower.includes('accessory') || lower.includes('kit'))
        return SERVICE_CATEGORIES.find(c => c.id === 'parts')!;
    return SERVICE_CATEGORIES[0]; // general (includes oil)
}

export default function BookingModal() {
    const { isOpen, closeBooking, serviceType } = useBooking();
    const [step, setStep] = useState<'input' | 'success'>('input');
    const [formData, setFormData] = useState({
        name: '',
        bikeModel: '',
        date: new Date().toISOString().split('T')[0],
        dropOffSlot: 'Morning (9 AM - 12 PM)',
        logistics: 'Self Drop-off',
        pickupAddress: '',
        description: '',
    });

    const matchedCategory = useMemo(() => matchCategory(serviceType), [serviceType]);
    const [selectedCategory, setSelectedCategory] = useState<string>(matchedCategory.id);

    useEffect(() => {
        setSelectedCategory(matchedCategory.id);
    }, [matchedCategory.id]);

    // Sync category when serviceType changes
    const activeCategory = useMemo(() => {
        return SERVICE_CATEGORIES.find(c => c.id === selectedCategory) || SERVICE_CATEGORIES[0];
    }, [selectedCategory]);

    // Reset description prefill when category changes
    const effectiveDescription = formData.description || activeCategory.description;

    const slots = [
        'Morning (9 AM - 12 PM)',
        'Afternoon (12 PM - 4 PM)',
        'Evening (4 PM - 8 PM)'
    ];

    const logisticsOptions = [
        { id: 'Self Drop-off', icon: <Bike size={16} />, label: 'I will Drop-off' },
        { id: 'Home Pickup', icon: <Zap size={16} />, label: 'Request Pickup (Stalled/Busy)' }
    ];

    const handleWhatsApp = () => {
        setStep('success');
    };

    const confirmBooking = () => {
        const clientName = formData.name || 'Rider';
        const couponCode = 'MOTOFIT-RIDER-5';
        const pickupDetail = formData.logistics === 'Home Pickup' && formData.pickupAddress 
            ? `\n📍 Pickup Address: ${formData.pickupAddress}` 
            : '';
        const destinationPlace = `\n🏢 Drop-off Lab: MotoFit 2, Chandkheda (Place ID: ChIJ-9YrbNCDXjkRhF-6ojNgrS8)`;

        const message = `Hi MotoFit, I'd like to book a service.
    
👤 Name: ${clientName}
🏍️ Bike: ${formData.bikeModel || 'Not specified'}
🔧 Service: ${activeCategory.label}${serviceType !== 'General Service' ? ` (${serviceType})` : ''}
📅 Date: ${formData.date}
⏰ Slot: ${formData.dropOffSlot}
🚚 Logistics: ${formData.logistics}${pickupDetail}${destinationPlace}${effectiveDescription ? `\n📝 Notes: ${effectiveDescription}` : ''}

🎟️ Coupon Code: ${couponCode}
💚 Discount: 5% off (pending your confirmation)

Thank you, ${clientName} — you're special! 🙏
Please confirm this booking and activate the coupon via WhatsApp.`;

        const encoded = encodeURIComponent(message);
        window.open(`https://wa.me/917259625881?text=${encoded}`, '_blank');
        closeBooking();
        setTimeout(() => setStep('input'), 500);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Immersive Backdrop with Mansi */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/90"
                    >
                        {/* Mansi Waving Background */}
                        <div
                            className="absolute inset-0 bg-cover bg-center opacity-40 md:opacity-50 transition-opacity duration-700"
                            style={{ backgroundImage: "url('/images/team/mansi-new.webp')" }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
                    </motion.div>

                    {/* Modal Container */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 flex items-center justify-center z-[101] p-4 overscroll-contain"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Book workshop inspection"
                        onClick={(e) => e.target === e.currentTarget && closeBooking()}
                    >
                        <div className="w-full max-w-lg bg-[#0a0a0a]/95 backdrop-blur-xl border border-[#2a2a2a] rounded-2xl overflow-hidden shadow-2xl relative z-10 flex flex-col max-h-[90vh]">

                            {/* Dynamic Header */}
                            <div className="p-5 border-b border-[#222] bg-[#111] relative overflow-hidden flex-shrink-0 text-center">
                                <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: activeCategory.color }} />
                                <div className="relative flex items-center justify-center mb-1">
                                    <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                                        {step === 'input' ? activeCategory.header : 'Booking Ready'}
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={closeBooking}
                                        aria-label="Close booking dialog"
                                        className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors p-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                                <p className="text-xs font-mono uppercase tracking-tighter" style={{ color: activeCategory.color }}>
                                    {activeCategory.subtitle} {/* Shop No 9 */}
                                </p>
                            </div>

                            {/* Body */}
                            <div className="p-6 overflow-y-auto custom-scrollbar overscroll-contain flex-1">
                                {step === 'input' ? (
                                    <div className="space-y-5">
                                        {/* Service Category Pills */}
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest text-center block">Service Type</label>
                                            <div className="flex flex-wrap gap-1.5 justify-center">
                                                {SERVICE_CATEGORIES.map((cat) => (
                                                    <button
                                                        key={cat.id}
                                                        onClick={() => setSelectedCategory(cat.id)}
                                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold border transition-all ${selectedCategory === cat.id
                                                            ? 'text-black border-transparent'
                                                            : 'bg-transparent border-[#333] text-gray-500 hover:border-gray-600 hover:text-white'
                                                            }`}
                                                        style={selectedCategory === cat.id ? { backgroundColor: cat.color, borderColor: cat.color } : {}}
                                                    >
                                                        {cat.icon}
                                                        {cat.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Grid for Name & Bike */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2 text-center">
                                                <label className="text-[10px] font-mono uppercase tracking-widest block" style={{ color: activeCategory.color }}>Pilot Name</label>
                                                <div className="relative group">
                                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-[#ff5e1a] transition-colors" size={16} />
                                                    <input
                                                        type="text"
                                                        placeholder="Kunal Thakor?"
                                                        className="w-full bg-[#050505] border border-[#222] rounded py-2.5 pl-10 pr-4 text-white text-sm focus:border-[#ff5e1a] focus:bg-[#0f0f0f] focus:outline-none transition-all placeholder:text-gray-700 text-center"
                                                        value={formData.name}
                                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2 text-center">
                                                <label className="text-[10px] font-mono text-[#00d1ff] uppercase tracking-widest block">Machine Model</label>
                                                <div className="relative group">
                                                    <Bike className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-[#00d1ff] transition-colors" size={16} />
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. Duke 390"
                                                        className="w-full bg-[#050505] border border-[#222] rounded py-2.5 pl-10 pr-4 text-white text-sm focus:border-[#00d1ff] focus:bg-[#0f0f0f] focus:outline-none transition-all placeholder:text-gray-700 text-center"
                                                        value={formData.bikeModel}
                                                        onChange={(e) => setFormData({ ...formData, bikeModel: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Description / Notes (contextual) */}
                                        {activeCategory.id !== 'general' && (
                                            <div className="space-y-2 text-center">
                                                <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Notes / Details</label>
                                                <textarea
                                                    rows={2}
                                                    placeholder="Describe your requirement..."
                                                    className="w-full bg-[#050505] border border-[#222] rounded py-2.5 px-4 text-white text-sm focus:border-white/50 focus:bg-[#0f0f0f] focus:outline-none transition-all placeholder:text-gray-700 text-center resize-none"
                                                    value={formData.description || activeCategory.description}
                                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                />
                                            </div>
                                        )}

                                        {/* Date Picker */}
                                        <div className="space-y-2 text-center">
                                            <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Intake Date</label>
                                            <div className="relative group">
                                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-white transition-colors" size={16} />
                                                <input
                                                    type="date"
                                                    className="w-full bg-[#050505] border border-[#222] rounded py-2.5 pl-10 pr-4 text-white text-sm focus:border-white/50 focus:outline-none transition-all [color-scheme:dark] text-center"
                                                    value={formData.date}
                                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        {/* Logistics */}
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest text-center block">Logistics Strategy</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                {logisticsOptions.map((opt) => (
                                                    <button
                                                        key={opt.id}
                                                        onClick={() => setFormData({ ...formData, logistics: opt.id })}
                                                        className={`flex flex-col items-center justify-center gap-2 p-3 rounded border transition-all ${formData.logistics === opt.id
                                                            ? 'bg-[#111] border-[#ff5e1a] text-[#ff5e1a]'
                                                            : 'bg-[#050505] border-[#222] text-gray-500 hover:border-gray-600'
                                                            }`}
                                                    >
                                                        {opt.icon}
                                                        <span className="text-[10px] font-bold uppercase tracking-tighter">{opt.label}</span>
                                                    </button>
                                                ))}
                                            </div>

                                            {/* Home Pickup Address & Place Autocomplete Selector */}
                                            {formData.logistics === 'Home Pickup' ? (
                                                <div className="p-3.5 rounded-xl border border-[#ff5e1a]/30 bg-[#0c0c0c] space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
                                                    <div className="flex items-center justify-between">
                                                        <label className="text-[10px] font-mono text-[#ff5e1a] uppercase tracking-wider flex items-center gap-1.5 font-bold">
                                                            <MapPin size={12} />
                                                            Pickup Address / Landmark
                                                        </label>
                                                        <span className="text-[9px] font-mono text-gray-500">Ahmedabad Zone</span>
                                                    </div>

                                                    <div className="relative group">
                                                        <input
                                                            type="text"
                                                            placeholder="Enter flat/house no, street, locality..."
                                                            value={formData.pickupAddress}
                                                            onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                                                            className="w-full bg-[#050505] border border-[#333] rounded-lg py-2 pl-3 pr-8 text-xs font-mono text-white placeholder:text-gray-600 focus:border-[#ff5e1a] focus:outline-none transition-all"
                                                        />
                                                        {typeof navigator !== 'undefined' && 'geolocation' in navigator && (
                                                            <button
                                                                type="button"
                                                                title="Detect current location"
                                                                onClick={() => {
                                                                    navigator.geolocation.getCurrentPosition(
                                                                        (pos) => {
                                                                            setFormData(prev => ({
                                                                                ...prev,
                                                                                pickupAddress: `GPS: ${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E (Chandkheda Area)`
                                                                            }));
                                                                        },
                                                                        () => {
                                                                            alert('Location access denied. Please type your area name.');
                                                                        }
                                                                    );
                                                                }}
                                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#ff5e1a] transition-colors p-1"
                                                            >
                                                                <Navigation size={12} />
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Quick Ahmedabad Area Chips */}
                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                        {['Chandkheda', 'Motera', 'New CG Road', 'Visat Circle', 'Sabarmati', 'Nigam Nagar'].map(area => (
                                                            <button
                                                                key={area}
                                                                type="button"
                                                                onClick={() => setFormData({ ...formData, pickupAddress: `${area}, Ahmedabad` })}
                                                                className="px-2 py-0.5 rounded text-[9px] font-mono bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:border-[#ff5e1a]/50 transition-all"
                                                            >
                                                                +{area}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <div className="flex items-center justify-between text-[9px] font-mono text-gray-500 pt-1 border-t border-[#1a1a1a]">
                                                        <span>Van Transport to Chandkheda Bay</span>
                                                        <span className="text-[#00d1ff]">Place ID: ChIJ-9YrbNCDXjkRhF-6ojNgrS8</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* Self Drop-off Place ID Badge */
                                                <div className="p-2.5 rounded-lg border border-[#222] bg-white/[0.02] flex items-center justify-between text-[10px] font-mono">
                                                    <div className="flex items-center gap-1.5 text-gray-400">
                                                        <MapPin size={12} className="text-[#ff5e1a]" />
                                                        <span>Drop-off Hub: <strong className="text-white">MotoFit 2, Chandkheda</strong></span>
                                                    </div>
                                                    <a
                                                        href="https://www.google.com/maps/search/?api=1&query=MotoFit+2+Bike+Service+Centre&query_place_id=ChIJ-9YrbNCDXjkRhF-6ojNgrS8"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-[#ff5e1a] hover:underline"
                                                    >
                                                        ChIJ-9YrbNCDXjkRhF-6ojNgrS8 ↗
                                                    </a>
                                                </div>
                                            )}
                                        </div>

                                        {/* Slot Selection */}
                                        <div className="space-y-2 pt-2 border-t border-[#1a1a1a]">
                                            <label className="text-[10px] font-mono text-gray-500 uppercase tracking-widest text-center block mb-2">Time Window</label>
                                            <div className="flex flex-wrap gap-2 justify-center">
                                                {slots.map((slot) => (
                                                    <button
                                                        key={slot}
                                                        onClick={() => setFormData({ ...formData, dropOffSlot: slot })}
                                                        className={`px-3 py-1.5 rounded-full text-[10px] font-mono border transition-all ${formData.dropOffSlot === slot
                                                            ? 'border-transparent text-black'
                                                            : 'bg-transparent border-[#333] text-gray-500 hover:border-gray-600 hover:text-white'
                                                            }`}
                                                        style={formData.dropOffSlot === slot ? { backgroundColor: activeCategory.color, borderColor: activeCategory.color } : {}}
                                                    >
                                                        {slot}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    /* Success State - Mansi's Message + Coupon */
                                    <div className="flex flex-col h-full">
                                        {/* Large High-Impact Image */}
                                        <div className="relative w-full h-[220px] rounded-2xl overflow-hidden border border-[#00d1ff]/30 shadow-[0_0_40px_rgba(0,209,255,0.15)] flex-shrink-0">
                                            <Image
                                                src="/images/team/mansi-new.webp"
                                                alt="Mansi Style"
                                                fill
                                                sizes="(max-width: 768px) 100vw, 500px"
                                                className="object-cover object-top hover:scale-105 transition-transform duration-700"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                                            <div className="absolute bottom-4 left-4 right-4">
                                                <h3 className="text-xl font-bold text-white italic drop-shadow-md">&quot;Best decision, yaar!&quot;</h3>
                                            </div>
                                        </div>

                                        {/* Personalized Coupon Card */}
                                        <div className="mt-4 rounded-xl border border-[#22c55e]/40 bg-[#0d1f12]/80 px-5 py-4 text-center">
                                            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1">Your Exclusive Coupon</p>
                                            <p className="text-[#22c55e] font-mono font-black text-xl tracking-widest drop-shadow-[0_0_12px_rgba(34,197,94,0.6)]">
                                                MOTOFIT-RIDER-5
                                            </p>
                                            <p className="text-white text-sm font-semibold mt-1">
                                                Thank You, <span className="text-[#22c55e]">{formData.name || 'Rider'}</span> — You are Special. <span className="text-[#22c55e] font-bold">5% Applied</span> on your service.
                                            </p>
                                            <p className="text-[9px] text-gray-600 font-mono mt-2">Confirmed by Akshat (+91-72596 25881) · If no reply in 1 hr → Samael (+91-63596 35416)</p>
                                        </div>

                                        <div className="space-y-2 text-center pt-4 px-2">
                                            <p className="text-gray-300 text-sm leading-relaxed">
                                                <span className="text-[#00d1ff] font-bold">Protocol Initiated.</span>
                                                <br />
                                                Akshat bhai is prepping the bay. Tap below to lock it in on WhatsApp!
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-6 border-t border-[#333] bg-[#050505]/80 flex-shrink-0">
                                {step === 'input' ? (
                                    <GlassButton
                                        variant="cyan"
                                        className="justify-center group h-12"
                                        fullWidth
                                        onClick={handleWhatsApp}
                                    >
                                        <MessageCircle size={20} className="mr-2 group-hover:scale-110 transition-transform" />
                                        <span className="font-bold uppercase tracking-widest">Secure Garage Slot</span>
                                    </GlassButton>
                                ) : (
                                    <div className="flex gap-3 w-full">
                                        <button
                                            onClick={() => setStep('input')}
                                            className="px-4 rounded-md border border-[#333] text-gray-400 hover:text-white hover:border-gray-500 transition-colors uppercase text-xs font-bold tracking-wider"
                                        >
                                            Back
                                        </button>
                                        <GlassButton
                                            variant="orange"
                                            className="justify-center group h-12 flex-1"
                                            onClick={confirmBooking}
                                        >
                                            <MessageCircle size={20} className="mr-2 group-hover:scale-110 transition-transform" />
                                            <span className="font-bold uppercase tracking-widest">Send on WhatsApp</span>
                                        </GlassButton>
                                    </div>
                                )}

                                {step === 'input' && (
                                    <div className="flex items-center justify-center gap-2 mt-3">
                                        <p className="text-[11px] text-gray-400 font-mono">
                                            MotoFit 2 Booking · Shop No 9, Chandkheda
                                        </p>
                                    </div>
                                )}
                            </div>

                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
