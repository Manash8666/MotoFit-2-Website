import {
    AHMEDABAD_PARTS_AREAS,
    DEPARTMENTS,
    PARTS_CATALOG,
    PartCatalogItem,
    formatINR,
} from '@/lib/parts-catalog';

/**
 * Server-only helper for Mansi Brain.
 * Keeps sans-parts.json out of the client bundle while giving the LLM exact
 * live catalog SKU prices, fitment, and MotoFit 2 Ahmedabad store policies.
 */

const STOP_WORDS = new Set([
    'a', 'an', 'the', 'is', 'are', 'was', 'were', 'am', 'be', 'been',
    'do', 'does', 'did', 'have', 'has', 'had', 'can', 'could', 'would', 'should', 'will',
    'for', 'of', 'in', 'on', 'at', 'to', 'from', 'by', 'with', 'about', 'and', 'or',
    'you', 'your', 'me', 'my', 'we', 'our', 'i', 'it', 'this', 'that', 'any', 'what',
    'which', 'how', 'much', 'many', 'price', 'cost', 'rate', 'rates', 'mrp', 'discount',
    'part', 'parts', 'store', 'shop', 'page', 'buy', 'order', 'available', 'stock',
    'tell', 'give', 'show', 'need', 'want', 'looking', 'sell', 'mansi', 'motofit',
    'bhai', 'didi', 'hai', 'ka', 'ki', 'ke', 'ko', 'mein', 'che', 'chahiye',
    'kitna', 'ketla', 'bike', 'motorcycle', 'scooter', 'ahmedabad',
]);

const PARTS_TRIGGER_REGEX = /\b(part|parts|catalog|catalogue|accessory|accessories|gear|store|shop|sku|mf2|order|track|tracking|shipment|courier|delivery|shipping|dispatch|waiting|prepaid|pre-paid|postpaid|post-paid|discount|mrp|exhaust|silencer|muffler|header|bend pipe|db killer|crash guard|leg guard|engine guard|slider|bash plate|sump|radiator|headlight|fog|aux|indicator|tail light|hazard|horn|seat|backrest|handlebar|riser|grip|footrest|lever|topper|key cover|top rack|luggage|saddle stay|top box|pannier|tank bag|jerry can|paddock|stand|tail tidy|phone mount|charger|carplay|mirror|windshield|visor|gloves|glove|helmet|jacket|kneeguard|boot|boots|tyre|tire|inflator|puncture|combo|kirtan|surat|mumbai|delhi|pune|vadodara|rajkot|bangalore|outstation|outside ahmedabad)\b/i;

const SYNONYM_EXPAND: Record<string, string[]> = {
    glove: ['gloves', 'riding gloves'],
    gloves: ['riding gloves', 'glove'],
    exhaust: ['exhaust', 'silencer', 'muffler'],
    silencer: ['exhaust', 'silencer'],
    crash: ['crash guard', 'leg guard', 'slider'],
    guard: ['crash guard', 'leg guard', 'bash plate', 'radiator', 'headlight grill'],
    fog: ['led fog', 'auxiliary light'],
    light: ['headlight', 'fog', 'tail light', 'indicator'],
    sump: ['bash plate', 'sump guard'],
    bash: ['bash plate', 'sump guard'],
    rack: ['top rack', 'carrier'],
    luggage: ['top box', 'saddle stay', 'tank bag', 'carrier'],
    bag: ['tank bag', 'saddle bag'],
    stand: ['paddock', 'center', 'side stand'],
    phone: ['mobile', 'phone mount', 'holder'],
    tyre: ['tyre', 'tire', 'inflator', 'puncture'],
    tire: ['tyre', 'tire', 'inflator', 'puncture'],
};

function tokenizeQuery(query: string): string[] {
    const cleaned = query
        .toLowerCase()
        .replace(/[^a-z0-9.\s/-]/g, ' ')
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

    const expanded = new Set<string>(cleaned);
    for (const token of cleaned) {
        const extra = SYNONYM_EXPAND[token];
        if (extra) {
            for (const syn of extra) {
                for (const sub of syn.split(/\s+/)) {
                    if (sub.length >= 2 && !STOP_WORDS.has(sub)) expanded.add(sub);
                }
            }
        }
    }
    return Array.from(expanded);
}

function scoreCatalogItem(item: PartCatalogItem, tokens: string[], rawUpper: string): number {
    if (tokens.length === 0) return 0;

    const skuUpper = item.sku.toUpperCase();
    const nameLower = item.name.toLowerCase();
    const typeLower = item.type.toLowerCase();
    const deptLower = item.dept.toLowerCase();
    const fitmentLower = item.fitment.join(' ').toLowerCase();
    const brandsLower = item.brands.join(' ').toLowerCase();
    const subTypesLower = item.subTypes.join(' ').toLowerCase();

    let score = 0;

    // Exact SKU mention in user prompt gets highest priority
    if (skuUpper.length >= 4 && rawUpper.includes(skuUpper)) {
        score += 40;
    }

    let tokenHits = 0;
    for (const token of tokens) {
        let matched = false;
        if (skuUpper.toLowerCase() === token) {
            score += 35;
            matched = true;
        } else if (skuUpper.toLowerCase().includes(token) && token.length >= 4) {
            score += 14;
            matched = true;
        }

        if (nameLower.includes(token)) {
            score += 8;
            matched = true;
        }
        if (typeLower.includes(token) || subTypesLower.includes(token)) {
            score += 7;
            matched = true;
        }
        if (fitmentLower.includes(token) || brandsLower.includes(token)) {
            score += 6;
            matched = true;
        }
        if (deptLower.includes(token)) {
            score += 3;
            matched = true;
        }

        if (matched) tokenHits += 1;
    }

    // Bonus for hitting multiple query terms simultaneously (e.g. "Hunter 350" + "Crash Guard")
    if (tokenHits >= 2) score += tokenHits * 4;
    if (tokenHits === 1 && tokens.length >= 3 && score < 15) {
        // Avoid noisy weak hits when user specified multi-word product/bike
        score -= 2;
    }

    return score;
}

export function searchPartsForMansi(query: string, limit = 5): PartCatalogItem[] {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const tokens = tokenizeQuery(trimmed);
    if (tokens.length === 0) return [];

    const rawUpper = trimmed.toUpperCase();
    const scored: { item: PartCatalogItem; score: number }[] = [];

    for (const item of PARTS_CATALOG) {
        const s = scoreCatalogItem(item, tokens, rawUpper);
        if (s >= 10) {
            scored.push({ item, score: s });
        }
    }

    scored.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.item.price > 0 && a.item.price <= 0) return 1;
        if (a.item.price > 0 && b.item.price <= 0) return -1;
        return a.item.price - b.item.price;
    });

    return scored.slice(0, limit).map((entry) => entry.item);
}

export function retrievePartsStoreContext(userMessage: string): string {
    if (!userMessage || userMessage.trim().length < 2) return '';

    const hasPartsIntent = PARTS_TRIGGER_REGEX.test(userMessage);
    const matchedItems = searchPartsForMansi(userMessage, 5);

    if (!hasPartsIntent && matchedItems.length === 0) {
        return '';
    }

    const deptSummary = DEPARTMENTS.map((d) => d.id).join(', ');
    const header = [
        '### [MOTOFIT 2 PARTS STORE LIVE INTEL — /parts]',
        '- Store Scope & Stock: All ' + PARTS_CATALOG.length.toLocaleString('en-IN') + ` MotoFit 2 branded parts & gear are **In Stock / Available** across ${DEPARTMENTS.length} departments (${deptSummary}).`,
        '- Pricing Rule: Revised MRP (+30% standard / +35% Classic Royal Enfield range) with a **Uniform 10% Store Discount** applied across the catalog (`₹75` to `₹2,00,475`; 12 custom items are Quote on Request). Parts Store items HAVE exact online catalog prices — quote them directly instead of saying "cannot quote without inspection" (lift inspection applies ONLY to workshop service/repair labor).',
        '- Shipping Rule: **FREE Ahmedabad Courier Shipping on Cart Value above ₹3,999** (In-Person Collection at Kirtan Complex Shop No 9 is always free).',
        '- Minimum Waiting Period: **10–15 Days** minimum waiting period on all parts orders.',
        '- Fulfillment & Payment Terms:',
        '  1) **In-Person Collection** at MotoFit 2, Shop No 9, Kirtan Complex, Nigam Nagar, Chandkheda, Ahmedabad: **PostPaid** (pay upon pickup after inspection).',
        '  2) **Courier Anywhere in Ahmedabad**: **Pre-Paid mandatory** (online/UPI payment before dispatch).',
        `- Geography Restriction (STRICT): Parts Store operates **exclusively in Ahmedabad, Gujarat** (e.g., ${AHMEDABAD_PARTS_AREAS.slice(0, 8).join(', ')}). We do NOT ship, courier, or fulfill parts orders outside Ahmedabad (decline outstation/Surat/Vadodara/Mumbai/Delhi shipping politely).`,
        '- Shipment Tracking: Customers track orders directly on `/parts` via the **"Track Shipment"** button using their Order ID (`MF2-YYMMDD-XXXX`) to view live milestone timeline, courier partner, AWB number & payment status.',
    ];

    if (matchedItems.length > 0) {
        const lines = matchedItems.map((item) => {
            const fitmentText = item.fitment.length > 0 ? item.fitment.slice(0, 4).join(', ') : item.brands.slice(0, 3).join(', ');
            const priceText =
                item.price > 0
                    ? `Sale ${formatINR(item.price)} (10% off MRP ${formatINR(item.mrp)})`
                    : 'Price on Request (custom quote)';
            return `- [${item.sku}] **${item.name}** | ${item.dept} -> ${item.type} | ${priceText}${fitmentText ? ` | Fitment: ${fitmentText}` : ''}`;
        });
        header.push('\nMatching Catalog Items for this Query:', ...lines);
    }

    return header.join('\n');
}

export function formatCatalogHitsForFallback(userMessage: string): string {
    if (!userMessage || userMessage.trim().length < 2) return '';
    const matchedItems = searchPartsForMansi(userMessage, 3);
    if (matchedItems.length === 0) return '';

    const items = matchedItems.map((item) => {
        const priceLabel =
            item.price > 0
                ? `${formatINR(item.price)} (10% Off MRP ${formatINR(item.mrp)})`
                : 'Price on Request';
        return `• **${item.name}** (\`${item.sku}\`) — ${priceLabel}`;
    });

    return `🛒 **Matching MotoFit 2 Parts (/parts):**\n${items.join('\n')}`;
}

