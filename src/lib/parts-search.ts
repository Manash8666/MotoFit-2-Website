import { PartCatalogItem } from '@/lib/parts-catalog';

const QUERY_SYNONYMS: Record<string, string[]> = {
    silencer: ['exhaust', 'muffler'],
    exhaust: ['silencer', 'muffler', 'bend'],
    muffler: ['exhaust', 'silencer'],
    leg: ['crash'],
    crash: ['leg', 'engine', 'slider'],
    sump: ['bash'],
    bash: ['sump'],
    aux: ['fog'],
    fog: ['auxiliary', 'aux'],
    spoke: ['wheel', 'rim'],
    rim: ['alloy', 'wheel', 'spoke'],
    tank: ['petrol', 'fuel'],
    petrol: ['tank', 'fuel'],
    reborn: ['classic 350 reborn'],
    gt650: ['continental gt 650', 'gt 650'],
    int650: ['interceptor 650'],
    ppf: ['lamination', 'sticker'],
    carrier: ['top rack', 'luggage'],
    rack: ['carrier'],
};

function normalizeTokens(query: string): string[] {
    return query
        .toLowerCase()
        .replace(/[^a-z0-9.\s/-]/g, ' ')
        .split(/\s+/)
        .map((t) => t.trim())
        .filter(Boolean);
}

/**
 * Computes a weighted relevance score for a catalog item against a user query.
 * Returns 0 when an AND-matched multi-token query does not match.
 */
export function scorePartMatch(part: PartCatalogItem, rawQuery: string): number {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return 1;

    const skuLower = (part.sku || '').toLowerCase();
    const nameLower = part.name.toLowerCase();
    const typeLower = part.type.toLowerCase();
    const deptLower = part.dept.toLowerCase();
    const fitmentLower = part.fitment.join(' ').toLowerCase();

    if (skuLower && skuLower === q) return 200;

    const tokens = normalizeTokens(q);
    if (tokens.length === 0) return 1;

    let score = 0;

    if (skuLower && skuLower.startsWith(q)) score += 90;
    else if (skuLower && skuLower.includes(q)) score += 60;

    if (nameLower.includes(q)) score += 50;

    for (const token of tokens) {
        let tokenScore = 0;

        if (skuLower && skuLower.includes(token)) tokenScore += 30;
        if (nameLower.includes(token)) tokenScore += 18;
        if (typeLower.includes(token)) tokenScore += 14;
        if (fitmentLower.includes(token)) tokenScore += 12;
        if (deptLower.includes(token)) tokenScore += 6;

        // Try single-token synonym expansion only if direct token didn't match
        if (tokenScore === 0) {
            const syns = QUERY_SYNONYMS[token];
            if (syns) {
                for (const syn of syns) {
                    if (
                        nameLower.includes(syn) ||
                        typeLower.includes(syn) ||
                        fitmentLower.includes(syn)
                    ) {
                        tokenScore += 10;
                        break;
                    }
                }
            }
        }

        if (tokenScore === 0) {
            // Require every query token (or its synonym) to match
            return 0;
        }
        score += tokenScore;
    }

    return score;
}

export interface SearchSuggestionsResult {
    parts: PartCatalogItem[];
    models: string[];
    subTypes: string[];
}

export function getInstantSuggestions(
    catalog: PartCatalogItem[],
    rawQuery: string,
    maxParts = 5
): SearchSuggestionsResult {
    const q = rawQuery.trim().toLowerCase();
    if (q.length < 2) return { parts: [], models: [], subTypes: [] };

    const scored: { part: PartCatalogItem; score: number }[] = [];
    const modelMatches = new Set<string>();
    const typeMatches = new Set<string>();

    for (const part of catalog) {
        const s = scorePartMatch(part, q);
        if (s > 0) {
            scored.push({ part, score: s });
        }
        for (const f of part.fitment) {
            if (f.toLowerCase().includes(q)) modelMatches.add(f);
        }
        if (part.type.toLowerCase().includes(q)) {
            typeMatches.add(part.type);
        }
    }

    scored.sort((a, b) => b.score - a.score || a.part.price - b.part.price);

    return {
        parts: scored.slice(0, maxParts).map((x) => x.part),
        models: [...modelMatches].slice(0, 4),
        subTypes: [...typeMatches].slice(0, 4),
    };
}

/**
 * Finds complementary cross-sell parts sharing bike compatibility from other categories.
 */
export function getRelatedCompatibleParts(
    target: PartCatalogItem,
    catalog: PartCatalogItem[],
    limit = 4
): PartCatalogItem[] {
    const targetBikes = new Set(
        target.fitment.filter((b) => !b.toLowerCase().includes('universal'))
    );

    const candidates: { part: PartCatalogItem; score: number }[] = [];

    for (const item of catalog) {
        if (item.id === target.id || item.price <= 0) continue;

        let sharedBikes = 0;
        for (const f of item.fitment) {
            if (targetBikes.has(f)) sharedBikes++;
        }

        if (targetBikes.size > 0 && sharedBikes === 0) continue;

        let score = sharedBikes * 10;
        // Prefer complementary categories (e.g., Exhaust + Guard + Tank + Lights)
        if (item.dept !== target.dept) score += 8;
        else if (item.type !== target.type) score += 4;
        else continue;

        candidates.push({ part: item, score });
    }

    candidates.sort((a, b) => b.score - a.score || a.part.price - b.part.price);
    return candidates.slice(0, limit).map((x) => x.part);
}
