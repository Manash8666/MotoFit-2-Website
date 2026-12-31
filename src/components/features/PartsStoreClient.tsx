'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    Search,
    X,
    ShoppingBag,
    SlidersHorizontal,
    LayoutGrid,
    List,
    Plus,
    Minus,
    Eye,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    Bike,
    ArrowLeft,
    Check,
    Wrench,
    MapPin,
    PackageSearch,
    Clock,
} from 'lucide-react';
import {
    PARTS_CATALOG,
    DEPARTMENTS,
    ORDERED_BRANDS,
    AHMEDABAD_PARTS_AREAS,
    AHMEDABAD_PARTS_FAQS,
    PartCatalogItem,
    DepartmentId,
    formatINR,
    getDepartmentMeta,
} from '@/lib/parts-catalog';
import type { PublicOrderTrackingView } from '@/lib/parts-orders';
import { PartDepartmentIcon } from './parts/PartDepartmentIcon';
import { PartQuickViewModal } from './parts/PartQuickViewModal';
import { PartsCartDrawer, CartItem } from './parts/PartsCartDrawer';
import { TrackOrderModal } from './parts/TrackOrderModal';
import { PartVisualMedia } from './parts/PartVisualMedia';

const CART_STORAGE_KEY = 'motofit_parts_cart_v1';
const ORDERS_STORAGE_KEY = 'motofit_recent_orders_v1';

type PriceTier = 'all' | 'under-1500' | '1500-5000' | '5000-15000' | 'over-15000' | 'quote';
type FitmentScope = 'all' | 'model-specific' | 'universal';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc' | 'sku-asc';
type ViewMode = 'grid' | 'table';

const PRICE_TIERS: { id: PriceTier; label: string }[] = [
    { id: 'all', label: 'All Prices' },
    { id: 'under-1500', label: 'Under ₹1,500' },
    { id: '1500-5000', label: '₹1,500 – ₹5,000' },
    { id: '5000-15000', label: '₹5,000 – ₹15,000' },
    { id: 'over-15000', label: '₹15,000+' },
    { id: 'quote', label: 'Price on Request' },
];

function matchesPriceTier(price: number, tier: PriceTier): boolean {
    switch (tier) {
        case 'under-1500':
            return price > 0 && price < 1500;
        case '1500-5000':
            return price >= 1500 && price <= 5000;
        case '5000-15000':
            return price > 5000 && price <= 15000;
        case 'over-15000':
            return price > 15000;
        case 'quote':
            return price <= 0;
        case 'all':
        default:
            return true;
    }
}

export default function PartsStoreClient() {
    const gridTopRef = useRef<HTMLDivElement>(null);

    // Filtering & view state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDept, setSelectedDept] = useState<'all' | DepartmentId>('all');
    const [selectedSubType, setSelectedSubType] = useState<string>('all');
    const [selectedBrand, setSelectedBrand] = useState<string>('all');
    const [selectedModel, setSelectedModel] = useState<string>('all');
    const [priceTier, setPriceTier] = useState<PriceTier>('all');
    const [fitmentScope, setFitmentScope] = useState<FitmentScope>('all');
    const [sortBy, setSortBy] = useState<SortOption>('featured');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [pageSize, setPageSize] = useState<number>(24);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

    // Interactive modals & shopping bag state
    const [quickViewPart, setQuickViewPart] = useState<PartCatalogItem | null>(null);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isTrackerOpen, setIsTrackerOpen] = useState(false);
    const [activeTrackOrderId, setActiveTrackOrderId] = useState<string | null>(null);
    const [recentOrderIds, setRecentOrderIds] = useState<string[]>([]);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Hydrate cart and recent order IDs from localStorage safely
    useEffect(() => {
        try {
            const raw = localStorage.getItem(CART_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as { id: number; qty: number }[];
                if (Array.isArray(parsed)) {
                    const byId = new Map(PARTS_CATALOG.map((p) => [p.id, p]));
                    const restored: CartItem[] = [];
                    for (const entry of parsed) {
                        const part = byId.get(entry.id);
                        if (part && entry.qty > 0) {
                            restored.push({ part, qty: Math.min(20, Math.round(entry.qty)) });
                        }
                    }
                    setCartItems(restored);
                }
            }
            const rawOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
            if (rawOrders) {
                const parsedIds = JSON.parse(rawOrders);
                if (Array.isArray(parsedIds)) {
                    setRecentOrderIds(parsedIds.filter((x): x is string => typeof x === 'string').slice(0, 6));
                }
            }
        } catch {
            // Safe ignore storage errors
        }
    }, []);

    // Persist cart changes
    useEffect(() => {
        try {
            const compact = cartItems.map((i) => ({ id: i.part.id, qty: i.qty }));
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
        } catch {
            // Safe ignore storage errors
        }
    }, [cartItems]);

    // Close mobile filters drawer on Escape
    useEffect(() => {
        if (!mobileFiltersOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMobileFiltersOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [mobileFiltersOpen]);

    // Brief feedback toast when item added
    const showToast = (msg: string) => {
        setToastMessage(msg);
    };

    useEffect(() => {
        if (!toastMessage) return;
        const timer = setTimeout(() => setToastMessage(null), 2200);
        return () => clearTimeout(timer);
    }, [toastMessage]);

    // Cart quantity lookup map
    const cartQtyById = useMemo(() => {
        const m = new Map<number, number>();
        for (const item of cartItems) {
            m.set(item.part.id, item.qty);
        }
        return m;
    }, [cartItems]);

    const addToCart = (part: PartCatalogItem, delta = 1) => {
        setCartItems((prev) => {
            const idx = prev.findIndex((i) => i.part.id === part.id);
            if (idx === -1) {
                return [...prev, { part, qty: Math.max(1, delta) }];
            }
            const next = [...prev];
            next[idx] = { ...next[idx], qty: Math.min(20, next[idx].qty + delta) };
            return next;
        });
        showToast(`Added ${part.sku || 'part'} to bag`);
    };

    const updateCartQty = (id: number, qty: number) => {
        if (qty <= 0) {
            setCartItems((prev) => prev.filter((i) => i.part.id !== id));
            return;
        }
        setCartItems((prev) =>
            prev.map((i) => (i.part.id === id ? { ...i, qty: Math.min(20, qty) } : i))
        );
    };

    const removeFromCart = (id: number) => {
        setCartItems((prev) => prev.filter((i) => i.part.id !== id));
    };

    const clearCart = () => setCartItems([]);

    // Department counts across full catalog
    const deptCounts = useMemo(() => {
        const counts = new Map<DepartmentId, number>();
        for (const d of DEPARTMENTS) counts.set(d.id, 0);
        for (const item of PARTS_CATALOG) {
            counts.set(item.dept, (counts.get(item.dept) || 0) + 1);
        }
        return counts;
    }, []);

    // Available specific bike models (filtered cleanly by selectedBrand)
    const availableModels = useMemo(() => {
        const counts = new Map<string, number>();
        for (const item of PARTS_CATALOG) {
            if (selectedBrand !== 'all' && !item.brands.includes(selectedBrand)) continue;
            for (const f of item.fitment) {
                if (selectedBrand !== 'all') {
                    const lowerF = f.toLowerCase();
                    const lowerB = selectedBrand.toLowerCase();
                    const matchesBrand =
                        lowerF.includes(lowerB) ||
                        (selectedBrand === 'Royal Enfield' && /himalayan|classic|meteor|hunter|interceptor|continental|shotgun|scram|electra|bullet|thunderbird|goan|guerrilla/.test(lowerF)) ||
                        (selectedBrand === 'Jawa' && /jawa|perak/.test(lowerF)) ||
                        (selectedBrand === 'Yamaha' && /mt-15|r15|aerox|xsr|fz/.test(lowerF)) ||
                        (selectedBrand === 'Honda' && /hness|cb350|cb200|hornet|dio/.test(lowerF)) ||
                        (selectedBrand === 'Bajaj' && /dominar|pulsar|avenger|chetak/.test(lowerF)) ||
                        (selectedBrand === 'Hero' && /xpulse|xtreme|splendor|destini|pleasure|vida|xoom|hf/.test(lowerF)) ||
                        (selectedBrand === 'TVS' && /apache|ronin|jupiter|ntorq|raider/.test(lowerF));
                    if (!matchesBrand) continue;
                }
                counts.set(f, (counts.get(f) || 0) + 1);
            }
        }
        return [...counts.entries()]
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .map(([model, count]) => ({ model, count }));
    }, [selectedBrand]);

    // Pre-subtype base filter so Sub-Type sidebar counts stay accurate!
    const baseFilteredParts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return PARTS_CATALOG.filter((item) => {
            if (selectedDept !== 'all' && item.dept !== selectedDept) return false;
            if (selectedBrand !== 'all' && !item.brands.includes(selectedBrand)) return false;
            if (selectedModel !== 'all' && !item.fitment.includes(selectedModel)) return false;
            if (!matchesPriceTier(item.price, priceTier)) return false;
            if (fitmentScope === 'universal' && !item.brands.includes('Universal')) return false;
            if (fitmentScope === 'model-specific' && item.brands.includes('Universal')) return false;
            if (q) {
                const haystack = `${item.name} ${item.sku} ${item.type} ${item.fitment.join(' ')}`.toLowerCase();
                const tokens = q.split(/\s+/).filter(Boolean);
                for (const tok of tokens) {
                    if (!haystack.includes(tok)) return false;
                }
            }
            return true;
        });
    }, [searchQuery, selectedDept, selectedBrand, selectedModel, priceTier, fitmentScope]);

    // Exact CSV Product Type differentiation counts under current filters
    const subTypeFacetList = useMemo(() => {
        const counts = new Map<string, number>();
        for (const item of baseFilteredParts) {
            for (const st of item.subTypes) {
                counts.set(st, (counts.get(st) || 0) + 1);
            }
        }
        return [...counts.entries()]
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .map(([subType, count]) => ({ subType, count }));
    }, [baseFilteredParts]);

    // Final filtered + sorted parts
    const filteredParts = useMemo(() => {
        const list =
            selectedSubType === 'all'
                ? [...baseFilteredParts]
                : baseFilteredParts.filter((item) => item.subTypes.includes(selectedSubType));

        switch (sortBy) {
            case 'price-asc':
                list.sort((a, b) => {
                    if (a.price <= 0 && b.price <= 0) return a.id - b.id;
                    if (a.price <= 0) return 1;
                    if (b.price <= 0) return -1;
                    return a.price - b.price || a.name.localeCompare(b.name);
                });
                break;
            case 'price-desc':
                list.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
                break;
            case 'name-asc':
                list.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'sku-asc':
                list.sort((a, b) => (a.sku || 'ZZZ').localeCompare(b.sku || 'ZZZ'));
                break;
            case 'featured':
            default:
                break;
        }
        return list;
    }, [baseFilteredParts, selectedSubType, sortBy]);

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedDept, selectedSubType, selectedBrand, selectedModel, priceTier, fitmentScope, sortBy, pageSize]);

    const totalPages = Math.max(1, Math.ceil(filteredParts.length / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedParts = useMemo(() => {
        const start = (safePage - 1) * pageSize;
        return filteredParts.slice(start, start + pageSize);
    }, [filteredParts, safePage, pageSize]);

    const handlePageChange = (nextPage: number) => {
        const clamped = Math.max(1, Math.min(totalPages, nextPage));
        setCurrentPage(clamped);
        gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const resetAllFilters = () => {
        setSearchQuery('');
        setSelectedDept('all');
        setSelectedSubType('all');
        setSelectedBrand('all');
        setSelectedModel('all');
        setPriceTier('all');
        setFitmentScope('all');
        setSortBy('featured');
    };

    const hasActiveFilters =
        searchQuery.trim() !== '' ||
        selectedDept !== 'all' ||
        selectedSubType !== 'all' ||
        selectedBrand !== 'all' ||
        selectedModel !== 'all' ||
        priceTier !== 'all' ||
        fitmentScope !== 'all';

    const cartTotalCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
    const cartSubtotal = cartItems.reduce((sum, i) => sum + (i.part.price > 0 ? i.part.price * i.qty : 0), 0);
    const activeDeptMeta = selectedDept !== 'all' ? getDepartmentMeta(selectedDept) : null;

    // Shared sidebar filter panel (used on desktop rail & mobile slide drawer)
    const FilterSidebarContent = () => (
        <div className="space-y-6">
            {/* Differentiation by Product Type */}
            <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                        Part Type ({subTypeFacetList.length})
                    </h2>
                    {selectedSubType !== 'all' && (
                        <button
                            type="button"
                            onClick={() => setSelectedSubType('all')}
                            className="text-[11px] font-mono text-[#ff5e1a] hover:underline"
                        >
                            Show All
                        </button>
                    )}
                </div>
                <div className="max-h-72 overflow-y-auto pr-1 space-y-1">
                    <button
                        type="button"
                        onClick={() => setSelectedSubType('all')}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left transition-colors ${
                            selectedSubType === 'all'
                                ? 'bg-[#ff5e1a] text-black font-bold'
                                : 'bg-[#111319] text-gray-300 hover:bg-white/10'
                        }`}
                    >
                        <span>All Sub-Types</span>
                        <span className="font-mono text-[11px] tabular-nums opacity-80">
                            {baseFilteredParts.length}
                        </span>
                    </button>
                    {subTypeFacetList.map(({ subType, count }) => {
                        const active = selectedSubType === subType;
                        return (
                            <button
                                key={subType}
                                type="button"
                                onClick={() => setSelectedSubType(active ? 'all' : subType)}
                                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors ${
                                    active
                                        ? 'bg-[#ff5e1a]/20 border border-[#ff5e1a] text-white font-semibold'
                                        : 'bg-[#111319] border border-transparent text-gray-300 hover:border-white/10 hover:text-white'
                                }`}
                            >
                                <span className="truncate">{subType}</span>
                                <span className="font-mono text-[11px] tabular-nums text-gray-400 shrink-0">
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Price Tier */}
            <div className="space-y-2.5 border-t border-white/10 pt-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-white">Price Range (INR)</h2>
                <div className="space-y-1">
                    {PRICE_TIERS.map((tier) => {
                        const active = priceTier === tier.id;
                        return (
                            <button
                                key={tier.id}
                                type="button"
                                onClick={() => setPriceTier(tier.id)}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left transition-colors ${
                                    active
                                        ? 'bg-[#00d1ff]/15 border border-[#00d1ff]/60 text-white font-semibold'
                                        : 'bg-[#111319] border border-transparent text-gray-300 hover:border-white/10 hover:text-white'
                                }`}
                            >
                                <span>{tier.label}</span>
                                {active && <Check size={13} className="text-[#00d1ff]" />}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Fitment Scope */}
            <div className="space-y-2.5 border-t border-white/10 pt-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-white">Fitment Type</h2>
                <div className="grid grid-cols-1 gap-1.5">
                    {(
                        [
                            { id: 'all', label: 'All Parts (Model + Universal)' },
                            { id: 'model-specific', label: 'Bike-Specific Fitment' },
                            { id: 'universal', label: 'Universal Fit Only' },
                        ] as { id: FitmentScope; label: string }[]
                    ).map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFitmentScope(opt.id)}
                            className={`px-3 py-2 rounded-lg text-xs text-left border transition-colors ${
                                fitmentScope === opt.id
                                    ? 'bg-white/10 border-white/30 text-white font-semibold'
                                    : 'bg-[#111319] border-transparent text-gray-400 hover:text-white'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {hasActiveFilters && (
                <button
                    type="button"
                    onClick={resetAllFilters}
                    className="w-full py-2.5 rounded-xl border border-[#ff5e1a]/50 text-[#ff5e1a] hover:bg-[#ff5e1a] hover:text-black font-semibold text-xs transition-colors"
                >
                    Reset All Filters
                </button>
            )}
        </div>
    );

    const startIdx = filteredParts.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const endIdx = Math.min(filteredParts.length, safePage * pageSize);

    // Compact page numbers generator
    const pageNumbers = useMemo(() => {
        const nums: (number | 'dots')[] = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) nums.push(i);
            return nums;
        }
        nums.push(1);
        if (safePage > 3) nums.push('dots');
        for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) {
            nums.push(i);
        }
        if (safePage < totalPages - 2) nums.push('dots');
        nums.push(totalPages);
        return nums;
    }, [safePage, totalPages]);

    return (
        <main id="main-content" className="min-h-screen bg-[#050505] text-white pt-24 pb-20">
            {/* Storefront Top Header */}
            <section className="border-b border-white/10 bg-[#090a0d]">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 text-xs font-mono text-gray-400 hover:text-[#ff5e1a] transition-colors"
                            >
                                <ArrowLeft size={13} />
                                Back to MotoFit 2 Home
                            </Link>
                            <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
                                MotoFit 2 <span className="text-[#ff5e1a]">Parts Store</span>{' '}
                                <span className="text-[#00d1ff]">Ahmedabad</span>
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-400">
                                All {PARTS_CATALOG.length.toLocaleString('en-IN')} MotoFit 2 branded parts In Stock · Uniform 10% Off All MRPs · Free Shipping Above ₹3,999 · PostPaid Kirtan Complex Pickup or Pre-Paid Ahmedabad Courier (10–15 Days Min. Wait)
                            </p>
                        </div>

                        {/* Track Shipment & Persistent Cart Bag Buttons */}
                        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTrackOrderId(recentOrderIds[0] || null);
                                    setIsTrackerOpen(true);
                                }}
                                aria-label="Track Shipment"
                                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#11151f] hover:bg-[#192030] border border-[#00d1ff]/40 text-white font-semibold text-xs sm:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                            >
                                <PackageSearch size={17} className="text-[#00d1ff]" />
                                <span>Track Shipment</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsCartOpen(true)}
                                aria-label={`Open order bag (${cartTotalCount} items)`}
                                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-sm transition-colors shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                <ShoppingBag size={18} />
                                <span>Order Bag</span>
                                <span className="px-2 py-0.5 rounded-md bg-black/20 font-mono text-xs tabular-nums">
                                    {cartTotalCount}
                                </span>
                                {cartSubtotal > 0 && (
                                    <span className="hidden sm:inline font-mono text-xs tabular-nums border-l border-black/20 pl-2">
                                        {formatINR(cartSubtotal)}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Store Policy Bar */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="px-2.5 py-1 rounded-md bg-[#22c55e]/20 border border-[#22c55e]/40 text-[#22c55e] font-semibold">
                            All Stocks Available
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#22c55e]">
                            Uniform 10% Store Discount
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ff5e1a]/15 border border-[#ff5e1a]/30 text-[#ff5e1a]">
                            <Clock size={12} />
                            10–15 Days Min. Waiting Period
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-gray-300">
                            Kirtan Complex Shop Collection: PostPaid
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#22c55e]">
                            Free Shipping Above ₹3,999
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#00d1ff]/10 border border-[#00d1ff]/30 text-[#00d1ff]">
                            Ahmedabad Courier: Pre-Paid Mandatory
                        </span>
                    </div>

                    {/* Search + Vehicle Fitment Bar */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        {/* Search Input */}
                        <div className="md:col-span-5 relative">
                            <label htmlFor="parts-search-input" className="sr-only">
                                Search parts by product name, SKU, or bike model
                            </label>
                            <Search
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                                aria-hidden="true"
                            />
                            <input
                                id="parts-search-input"
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search part, SKU (e.g. EXH203v1), or bike..."
                                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#11131a] border border-white/15 text-base md:text-sm text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Clear search query"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-gray-400 hover:text-white"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>

                        {/* Brand Dropdown */}
                        <div className="md:col-span-3 relative">
                            <label htmlFor="parts-brand-select" className="sr-only">
                                Filter by Motorcycle Brand
                            </label>
                            <Bike
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00d1ff] pointer-events-none"
                                aria-hidden="true"
                            />
                            <select
                                id="parts-brand-select"
                                value={selectedBrand}
                                onChange={(e) => {
                                    setSelectedBrand(e.target.value);
                                    setSelectedModel('all');
                                }}
                                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#11131a] border border-white/15 text-base md:text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                            >
                                <option value="all">All Brands / Bikes</option>
                                {ORDERED_BRANDS.map((brand) => (
                                    <option key={brand} value={brand}>
                                        {brand}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Exact Model Dropdown */}
                        <div className="md:col-span-4">
                            <label htmlFor="parts-model-select" className="sr-only">
                                Filter by Exact Bike Model
                            </label>
                            <select
                                id="parts-model-select"
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#11131a] border border-white/15 text-base md:text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d1ff]"
                            >
                                <option value="all">
                                    {selectedBrand === 'all'
                                        ? `All Bike Models (${availableModels.length})`
                                        : `All ${selectedBrand} Models (${availableModels.length})`}
                                </option>
                                {availableModels.map(({ model, count }) => (
                                    <option key={model} value={model}>
                                        {model} ({count})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Department Differentiation Strip */}
                    <div
                        role="tablist"
                        aria-label="Parts Departments"
                        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={selectedDept === 'all'}
                            onClick={() => {
                                setSelectedDept('all');
                                setSelectedSubType('all');
                            }}
                            className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                                selectedDept === 'all'
                                    ? 'bg-[#ff5e1a] border-[#ff5e1a] text-black'
                                    : 'bg-[#11131a] border-white/10 text-gray-300 hover:border-white/25 hover:text-white'
                            }`}
                        >
                            <span>All Departments</span>
                            <span className="font-mono text-[11px] opacity-80 tabular-nums">
                                {PARTS_CATALOG.length}
                            </span>
                        </button>

                        {DEPARTMENTS.map((dept) => {
                            const active = selectedDept === dept.id;
                            const count = deptCounts.get(dept.id) || 0;
                            return (
                                <button
                                    key={dept.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => {
                                        setSelectedDept(active ? 'all' : dept.id);
                                        setSelectedSubType('all');
                                    }}
                                    className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                                        active
                                            ? 'bg-white text-black border-white'
                                            : 'bg-[#11131a] border-white/10 text-gray-300 hover:border-white/25 hover:text-white'
                                    }`}
                                >
                                    <PartDepartmentIcon
                                        dept={dept.id}
                                        size={14}
                                        className={active ? 'text-black' : 'text-[#ff5e1a]'}
                                    />
                                    <span>{dept.shortLabel}</span>
                                    <span className="font-mono text-[11px] opacity-75 tabular-nums">
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Main Storefront Body */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Desktop Filter Sidebar */}
                    <aside
                        aria-label="Part filters"
                        className="hidden lg:block lg:col-span-3 sticky top-24 rounded-2xl bg-[#0a0b0f] border border-white/10 p-5"
                    >
                        <FilterSidebarContent />
                    </aside>

                    {/* Catalog Column */}
                    <div ref={gridTopRef} className="lg:col-span-9 space-y-5 min-w-0">
                        {/* Department Visual Spec Banner when a department is active */}
                        {activeDeptMeta && (
                            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0d0f14] grid grid-cols-1 sm:grid-cols-12 items-center">
                                <div className="sm:col-span-4 relative h-32 sm:h-full min-h-[120px] bg-black">
                                    <Image
                                        src={activeDeptMeta.bannerImage}
                                        alt={activeDeptMeta.id}
                                        fill
                                        sizes="(max-width: 640px) 100vw, 300px"
                                        className="object-cover opacity-85"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0d0f14]/80" />
                                </div>
                                <div className="sm:col-span-8 p-4 sm:p-5 space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-white/5 border border-white/10"
                                            style={{ color: activeDeptMeta.accentHex }}
                                        >
                                            <PartDepartmentIcon dept={activeDeptMeta.id} size={12} />
                                            {activeDeptMeta.id}
                                        </span>
                                        <span className="text-xs font-mono text-gray-400">
                                            {filteredParts.length} matching items
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-200">{activeDeptMeta.description}</p>
                                    <p className="text-xs text-gray-400 flex items-center gap-1.5">
                                        <Wrench size={12} className="text-[#00d1ff] shrink-0" />
                                        {activeDeptMeta.installNote}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Controls Bar: Mobile Filter trigger, Count, Sort, Page Size, View Mode */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0a0b0f] border border-white/10 px-4 py-3">
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setMobileFiltersOpen(true)}
                                    className="lg:hidden inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151822] border border-white/15 text-xs font-semibold text-white"
                                >
                                    <SlidersHorizontal size={14} className="text-[#ff5e1a]" />
                                    Filters ({subTypeFacetList.length} types)
                                </button>
                                <p className="text-xs text-gray-300 font-mono tabular-nums">
                                    Showing <span className="text-white font-bold">{startIdx}</span>–
                                    <span className="text-white font-bold">{endIdx}</span> of{' '}
                                    <span className="text-[#ff5e1a] font-bold">{filteredParts.length}</span> parts
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <label htmlFor="parts-sort-select" className="sr-only">
                                    Sort parts
                                </label>
                                <select
                                    id="parts-sort-select"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                                    className="px-3 py-1.5 rounded-lg bg-[#12141c] border border-white/15 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                >
                                    <option value="featured">Sort: Catalog Order (A–Z)</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                    <option value="name-asc">Name: A to Z</option>
                                    <option value="sku-asc">SKU: A to Z</option>
                                </select>

                                <label htmlFor="parts-pagesize-select" className="sr-only">
                                    Items per page
                                </label>
                                <select
                                    id="parts-pagesize-select"
                                    value={pageSize}
                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#12141c] border border-white/15 text-xs font-mono text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                >
                                    <option value={24}>24 / page</option>
                                    <option value={48}>48 / page</option>
                                    <option value={96}>96 / page</option>
                                </select>

                                <div className="inline-flex rounded-lg border border-white/15 bg-[#12141c] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('grid')}
                                        aria-label="Grid view"
                                        aria-pressed={viewMode === 'grid'}
                                        className={`p-1.5 rounded-md transition-colors ${
                                            viewMode === 'grid' ? 'bg-[#ff5e1a] text-black' : 'text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <LayoutGrid size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('table')}
                                        aria-label="Spec table view"
                                        aria-pressed={viewMode === 'table'}
                                        className={`p-1.5 rounded-md transition-colors ${
                                            viewMode === 'table' ? 'bg-[#ff5e1a] text-black' : 'text-gray-400 hover:text-white'
                                        }`}
                                    >
                                        <List size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Active Removable Filter Chips */}
                        {hasActiveFilters && (
                            <div className="flex flex-wrap items-center gap-2">
                                {selectedDept !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedDept('all')}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs text-white hover:bg-white/20"
                                    >
                                        Dept: {selectedDept} <X size={12} />
                                    </button>
                                )}
                                {selectedSubType !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedSubType('all')}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ff5e1a]/20 border border-[#ff5e1a]/50 text-xs text-white"
                                    >
                                        Type: {selectedSubType} <X size={12} />
                                    </button>
                                )}
                                {selectedBrand !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedBrand('all');
                                            setSelectedModel('all');
                                        }}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00d1ff]/15 border border-[#00d1ff]/40 text-xs text-white"
                                    >
                                        Brand: {selectedBrand} <X size={12} />
                                    </button>
                                )}
                                {selectedModel !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedModel('all')}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00d1ff]/15 border border-[#00d1ff]/40 text-xs text-white"
                                    >
                                        Bike: {selectedModel} <X size={12} />
                                    </button>
                                )}
                                {priceTier !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => setPriceTier('all')}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs text-white"
                                    >
                                        Price: {PRICE_TIERS.find((t) => t.id === priceTier)?.label} <X size={12} />
                                    </button>
                                )}
                                {fitmentScope !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => setFitmentScope('all')}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs text-white"
                                    >
                                        Scope: {fitmentScope} <X size={12} />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={resetAllFilters}
                                    className="text-xs font-mono text-[#ff5e1a] hover:underline ml-1"
                                >
                                    Clear all
                                </button>
                            </div>
                        )}

                        {/* Empty State */}
                        {paginatedParts.length === 0 ? (
                            <div className="rounded-2xl border border-white/10 bg-[#0a0b0f] py-16 px-6 text-center space-y-3">
                                <p className="text-base font-bold text-white">No matching parts found</p>
                                <p className="text-xs text-gray-400 max-w-md mx-auto">
                                    Try clearing your bike model filter or searching by a broader keyword (for example: Exhaust, Crash Guard, Fog Light, Hunter 350, or Jawa 42).
                                </p>
                                <button
                                    type="button"
                                    onClick={resetAllFilters}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ff5e1a] text-black font-bold text-xs"
                                >
                                    Reset Store Filters
                                </button>
                            </div>
                        ) : viewMode === 'grid' ? (
                            /* Product Card Grid View */
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                {paginatedParts.map((part) => {
                                    const deptMeta = getDepartmentMeta(part.dept);
                                    const inCartQty = cartQtyById.get(part.id) || 0;
                                    const previewFitments = part.fitment.slice(0, 2);
                                    const extraFitments = part.fitment.length - previewFitments.length;

                                    return (
                                        <article
                                            key={part.id}
                                            className="flex flex-col justify-between rounded-2xl bg-[#0b0c10] border border-[#22252e] hover:border-[#ff5e1a]/50 transition-colors overflow-hidden"
                                        >
                                            <div>
                                                {/* Product Studio Image */}
                                                <button
                                                    type="button"
                                                    onClick={() => setQuickViewPart(part)}
                                                    aria-label={`Inspect ${part.name}`}
                                                    className="relative w-full aspect-[4/3] bg-[#0c0d10] block overflow-hidden border-b border-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a]"
                                                >
                                                    <PartVisualMedia
                                                        part={part}
                                                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10]/90 via-transparent to-black/30" />
                                                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                                        <span className="px-2 py-0.5 rounded bg-[#ff5e1a] text-black text-[10px] font-black uppercase tracking-wider">
                                                            {part.brand || 'MotoFit 2'}
                                                        </span>
                                                        <span className="px-2 py-0.5 rounded bg-[#22c55e] text-black text-[10px] font-black uppercase tracking-wider">
                                                            In Stock
                                                        </span>
                                                    </div>
                                                    {part.sku && (
                                                        <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/75 border border-white/15 text-[10px] font-mono text-gray-200">
                                                            {part.sku}
                                                        </span>
                                                    )}
                                                </button>

                                                <div className="p-4 pb-0 space-y-2.5">
                                                    {/* Category Differentiation Pill */}
                                                    <div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedSubType(part.type)}
                                                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono truncate max-w-full"
                                                            style={{ color: deptMeta.accentHex }}
                                                            title={`Filter by ${part.type}`}
                                                        >
                                                            <PartDepartmentIcon dept={part.dept} size={12} />
                                                            <span className="truncate">{part.type}</span>
                                                        </button>
                                                    </div>

                                                    {/* Product Name */}
                                                    <h3 className="text-sm font-bold text-white leading-snug line-clamp-2 min-h-[2.5rem]">
                                                        <button
                                                            type="button"
                                                            onClick={() => setQuickViewPart(part)}
                                                            className="text-left hover:text-[#ff5e1a] transition-colors focus-visible:outline-none focus-visible:underline"
                                                        >
                                                            {part.name}
                                                        </button>
                                                    </h3>

                                                    {/* Vehicle Fitment Compatibility Badges */}
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        {previewFitments.map((bike) => (
                                                            <button
                                                                key={bike}
                                                                type="button"
                                                                onClick={() => setSelectedModel(bike)}
                                                                className="px-2 py-0.5 rounded bg-[#141720] hover:bg-[#1d2230] border border-white/5 text-[11px] text-gray-300 truncate max-w-[165px]"
                                                                title={`Filter by ${bike}`}
                                                            >
                                                                {bike}
                                                            </button>
                                                        ))}
                                                        {extraFitments > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setQuickViewPart(part)}
                                                                className="px-2 py-0.5 rounded bg-[#141720] text-[11px] font-mono text-[#00d1ff] hover:underline"
                                                            >
                                                                +{extraFitments} more
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Price + E-Commerce Action Footer */}
                                            <div className="m-4 mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
                                                <div>
                                                    <div className="flex items-baseline gap-1.5 flex-wrap">
                                                        <p className="text-base font-black text-white tabular-nums">
                                                            {formatINR(part.price)}
                                                        </p>
                                                        {part.mrp > part.price && part.price > 0 && (
                                                            <span className="text-[11px] font-mono text-gray-500 line-through tabular-nums">
                                                                {formatINR(part.mrp)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-[10px] font-mono text-[#22c55e] truncate max-w-[145px]">
                                                        {part.price > 0 ? '10% Off MRP · 10–15d wait' : part.dept}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setQuickViewPart(part)}
                                                        aria-label={`View details for ${part.name}`}
                                                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors"
                                                    >
                                                        <Eye size={15} />
                                                    </button>

                                                    {inCartQty === 0 ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => addToCart(part, 1)}
                                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                                        >
                                                            <Plus size={14} />
                                                            Add
                                                        </button>
                                                    ) : (
                                                        <div className="inline-flex items-center rounded-xl bg-[#ff5e1a]/15 border border-[#ff5e1a] p-0.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => updateCartQty(part.id, inCartQty - 1)}
                                                                aria-label={`Decrease quantity for ${part.name}`}
                                                                className="w-7 h-7 rounded-lg flex items-center justify-center text-white hover:bg-[#ff5e1a]/30"
                                                            >
                                                                <Minus size={13} />
                                                            </button>
                                                            <span className="w-6 text-center font-mono text-xs font-bold text-white tabular-nums">
                                                                {inCartQty}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => updateCartQty(part.id, inCartQty + 1)}
                                                                aria-label={`Increase quantity for ${part.name}`}
                                                                className="w-7 h-7 rounded-lg flex items-center justify-center text-white hover:bg-[#ff5e1a]/30"
                                                            >
                                                                <Plus size={13} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            /* Spec List Table View */
                            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0b0c10]">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-white/10 bg-[#111319] text-[11px] font-mono uppercase text-gray-400">
                                            <th className="py-3 px-4">Part &amp; Fitment</th>
                                            <th className="py-3 px-3">Type</th>
                                            <th className="py-3 px-3">SKU</th>
                                            <th className="py-3 px-3 text-right">MRP</th>
                                            <th className="py-3 px-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-xs">
                                        {paginatedParts.map((part) => {
                                            const inCartQty = cartQtyById.get(part.id) || 0;
                                            return (
                                                <tr key={part.id} className="hover:bg-white/[0.03] transition-colors">
                                                    <td className="py-3 px-4 max-w-md">
                                                        <div className="flex items-center gap-3">
                                                            <div className="relative w-12 h-9 rounded-lg overflow-hidden border border-white/10 bg-[#0c0d10] shrink-0">
                                                                <PartVisualMedia part={part} sizes="48px" compact />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setQuickViewPart(part)}
                                                                    className="font-semibold text-white hover:text-[#ff5e1a] text-left block"
                                                                >
                                                                    {part.name}
                                                                </button>
                                                                <p className="text-[11px] text-gray-400 mt-0.5 truncate max-w-sm">
                                                                    {part.fitment.join(', ')}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-3 font-mono text-[11px] text-[#00d1ff] whitespace-nowrap">
                                                        {part.type}
                                                    </td>
                                                    <td className="py-3 px-3 font-mono text-[11px] text-gray-400 whitespace-nowrap">
                                                        <div>{part.sku || '—'}</div>
                                                        <div className="text-[10px] text-[#22c55e]">In Stock</div>
                                                    </td>
                                                    <td className="py-3 px-3 text-right font-bold text-white tabular-nums whitespace-nowrap">
                                                        <div>{formatINR(part.price)}</div>
                                                        {part.mrp > part.price && part.price > 0 && (
                                                            <div className="text-[10px] font-mono text-gray-500 line-through">
                                                                {formatINR(part.mrp)}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-right whitespace-nowrap">
                                                        {inCartQty === 0 ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => addToCart(part, 1)}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ff5e1a] hover:bg-[#ff7438] text-black font-bold text-xs"
                                                            >
                                                                <Plus size={13} />
                                                                Add
                                                            </button>
                                                        ) : (
                                                            <div className="inline-flex items-center rounded-lg bg-[#ff5e1a]/15 border border-[#ff5e1a] p-0.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateCartQty(part.id, inCartQty - 1)}
                                                                    aria-label={`Decrease quantity for ${part.name}`}
                                                                    className="w-6 h-6 flex items-center justify-center text-white"
                                                                >
                                                                    <Minus size={12} />
                                                                </button>
                                                                <span className="w-6 text-center font-mono text-xs font-bold text-white tabular-nums">
                                                                    {inCartQty}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateCartQty(part.id, inCartQty + 1)}
                                                                    aria-label={`Increase quantity for ${part.name}`}
                                                                    className="w-6 h-6 flex items-center justify-center text-white"
                                                                >
                                                                    <Plus size={12} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Pagination Bar */}
                        {totalPages > 1 && (
                            <nav
                                aria-label="Catalog pagination"
                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0a0b0f] border border-white/10 px-4 py-3"
                            >
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => handlePageChange(safePage - 1)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#12141c] border border-white/15 text-xs font-semibold text-white disabled:opacity-40 hover:border-[#ff5e1a]"
                                >
                                    <ChevronLeft size={14} />
                                    Previous
                                </button>

                                <div className="flex flex-wrap items-center gap-1">
                                    {pageNumbers.map((entry, idx) =>
                                        entry === 'dots' ? (
                                            <span key={`dots-${idx}`} className="px-2 text-xs text-gray-500">
                                                ...
                                            </span>
                                        ) : (
                                            <button
                                                key={entry}
                                                type="button"
                                                onClick={() => handlePageChange(entry)}
                                                aria-current={entry === safePage ? 'page' : undefined}
                                                className={`min-w-[34px] h-8 px-2 rounded-lg text-xs font-mono tabular-nums transition-colors ${
                                                    entry === safePage
                                                        ? 'bg-[#ff5e1a] text-black font-bold'
                                                        : 'bg-[#12141c] text-gray-300 hover:bg-white/10'
                                                }`}
                                            >
                                                {entry}
                                            </button>
                                        )
                                    )}
                                </div>

                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => handlePageChange(safePage + 1)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#12141c] border border-white/15 text-xs font-semibold text-white disabled:opacity-40 hover:border-[#ff5e1a]"
                                >
                                    Next
                                    <ChevronRight size={14} />
                                </button>
                            </nav>
                        )}
                    </div>
                </div>

                {/* Ahmedabad-Only AEO / AIO / GEO Local Coverage & Store Answers */}
                <section
                    aria-label="Ahmedabad Parts Store Coverage and FAQ"
                    className="mt-12 rounded-2xl bg-[#090a0e] border border-white/10 p-6 sm:p-8 space-y-6"
                >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
                        <div className="space-y-1">
                            <p className="inline-flex items-center gap-1.5 text-xs font-mono text-[#00d1ff]">
                                <MapPin size={13} aria-hidden="true" />
                                Ahmedabad-Exclusive Store · Chandkheda, Gujarat
                            </p>
                            <h2 className="text-lg sm:text-xl font-bold text-white">
                                Bike Parts &amp; Workshop Fitment Across Ahmedabad
                            </h2>
                        </div>
                        <p className="text-xs font-mono text-gray-400">
                            Shop No 9, Kirtan Complex, New CG Road, Chandkheda 382424
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {AHMEDABAD_PARTS_AREAS.map((area) => (
                            <span
                                key={area}
                                className="px-2.5 py-1 rounded-md bg-[#11131a] border border-white/10 text-xs text-gray-300"
                            >
                                {area}, Ahmedabad
                            </span>
                        ))}
                    </div>

                    <div className="space-y-2">
                        {AHMEDABAD_PARTS_FAQS.map((faq, idx) => {
                            const isOpen = openFaqIndex === idx;
                            return (
                                <div
                                    key={faq.question}
                                    className="rounded-xl bg-[#0d0f15] border border-white/10 overflow-hidden"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                                        aria-expanded={isOpen}
                                        className="w-full px-4 py-3 flex items-center justify-between text-left gap-3 hover:bg-white/[0.02]"
                                    >
                                        <span className="text-xs sm:text-sm font-semibold text-white">
                                            {faq.question}
                                        </span>
                                        <ChevronDown
                                            size={15}
                                            className={`shrink-0 text-[#ff5e1a] transition-transform ${
                                                isOpen ? 'rotate-180' : ''
                                            }`}
                                        />
                                    </button>
                                    {isOpen && (
                                        <p className="px-4 pb-3.5 pt-1 text-xs text-gray-400 leading-relaxed border-t border-white/5">
                                            {faq.answer}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            {/* Mobile Filter Drawer */}
            {mobileFiltersOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Filter parts catalog"
                    className="fixed inset-0 z-[95] flex lg:hidden"
                >
                    <button
                        type="button"
                        aria-label="Close filters"
                        onClick={() => setMobileFiltersOpen(false)}
                        className="fixed inset-0 bg-black/75 backdrop-blur-sm border-0 cursor-default"
                    />
                    <div className="relative z-10 w-80 max-w-[85vw] h-full bg-[#0a0b0f] border-r border-white/15 p-5 overflow-y-auto space-y-4">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <span className="text-sm font-bold text-white uppercase">Filter Parts</span>
                            <button
                                type="button"
                                onClick={() => setMobileFiltersOpen(false)}
                                aria-label="Close filters"
                                className="p-1.5 rounded-lg text-gray-400 hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <FilterSidebarContent />
                    </div>
                </div>
            )}

            {/* Quick View Product Modal */}
            <PartQuickViewModal
                part={quickViewPart}
                inCartQty={quickViewPart ? cartQtyById.get(quickViewPart.id) || 0 : 0}
                onClose={() => setQuickViewPart(null)}
                onAddToCart={addToCart}
                onSelectFitment={(bike) => {
                    setSelectedModel(bike);
                    setSelectedBrand('all');
                }}
            />

            {/* Cart Drawer */}
            <PartsCartDrawer
                isOpen={isCartOpen}
                items={cartItems}
                onClose={() => setIsCartOpen(false)}
                onUpdateQty={updateCartQty}
                onRemove={removeFromCart}
                onClearCart={clearCart}
                onOrderCreated={(order: PublicOrderTrackingView) => {
                    const nextIds = [order.orderId, ...recentOrderIds.filter((id) => id !== order.orderId)].slice(0, 6);
                    setRecentOrderIds(nextIds);
                    try {
                        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextIds));
                    } catch {
                        // Safe ignore
                    }
                }}
                onOpenTracker={(orderId: string) => {
                    setActiveTrackOrderId(orderId);
                    setIsTrackerOpen(true);
                }}
            />

            {/* Shipment / Order Tracker Modal */}
            <TrackOrderModal
                isOpen={isTrackerOpen}
                initialOrderId={activeTrackOrderId}
                recentOrderIds={recentOrderIds}
                onClose={() => setIsTrackerOpen(false)}
            />

            {/* Subtle Add-to-Cart Toast */}
            {toastMessage && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-6 left-6 z-[90] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#11151c] border border-[#ff5e1a]/60 text-xs font-semibold text-white shadow-2xl"
                >
                    <ShoppingBag size={14} className="text-[#ff5e1a]" />
                    <span>{toastMessage}</span>
                    <button
                        type="button"
                        onClick={() => setIsCartOpen(true)}
                        className="ml-2 text-[#ff5e1a] hover:underline font-mono"
                    >
                        View Bag
                    </button>
                </div>
            )}
        </main>
    );
}
