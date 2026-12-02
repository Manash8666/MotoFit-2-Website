/**
 * Mansi Engineering Knowledge Retrieval Engine
 * Indexes the curated motorcycle engineering JSON bases (defects, frame architecture,
 * suspension setups, and terrain tuning) using static ES imports for zero-latency,
 * serverless-safe execution.
 */

import manufacturingDefects from './data/youtube-expertise/manufacturing-defects.json';
import mechanicalArchitecture from './data/youtube-expertise/mechanical-architecture.json';
import suspensionCompatibility from './data/youtube-expertise/suspension-compatibility.json';
import terrainTuning from './data/youtube-expertise/terrain-tuning.json';

interface KnowledgeSnippet {
    id: string;
    domain: 'defect' | 'architecture' | 'suspension' | 'terrain';
    bikeTags: string[];
    keywords: string[];
    summary: string;
}

function normalizeBikeTags(bikeModel?: string): string[] {
    if (!bikeModel) return [];
    const lower = bikeModel.toLowerCase();
    const tags = [lower];
    if (lower.includes('650') || lower.includes('interceptor') || lower.includes('continental') || lower.includes('gt')) {
        tags.push('re650', 'interceptor', 'continental', '650');
    }
    if (lower.includes('classic') || lower.includes('bullet') || lower.includes('350')) {
        tags.push('reclassic350', 'classic', 'bullet', '350');
    }
    if (lower.includes('himalayan')) {
        tags.push('himalayan', 'himalayan411', 'himalayan450');
    }
    if (lower.includes('ktm') || lower.includes('duke') || lower.includes('390') || lower.includes('adv')) {
        tags.push('ktm', 'ktm390adventure', 'ktmduke200', 'duke', '390');
    }
    return tags;
}

const INDEX: KnowledgeSnippet[] = (() => {
    const items: KnowledgeSnippet[] = [];

    if (Array.isArray(manufacturingDefects)) {
        for (const d of manufacturingDefects as any[]) {
            const fix = Array.isArray(d.durabilityMods) && d.durabilityMods[0]
                ? `Recommended Fix: ${d.durabilityMods[0].modName} — ${d.durabilityMods[0].description}`
                : '';
            items.push({
                id: d.id,
                domain: 'defect',
                bikeTags: normalizeBikeTags(d.bikeModel),
                keywords: `${d.bikeModel} ${d.failureMode} ${d.symptom} ${d.rootCause?.designFlaw || ''}`
                    .toLowerCase()
                    .split(/[^a-z0-9]+/)
                    .filter((w) => w.length > 2),
                summary: `[${d.bikeModel} Engineering Alert] Symptom: ${d.symptom}. Root Cause: ${d.rootCause?.designFlaw || d.rootCause?.engineeringExplanation || 'Factory tolerance drift'}. ${fix}`.trim(),
            });
        }
    }

    if (mechanicalArchitecture && typeof mechanicalArchitecture === 'object') {
        for (const [bikeKey, entries] of Object.entries(mechanicalArchitecture as Record<string, any[]>)) {
            if (!Array.isArray(entries)) continue;
            for (const a of entries) {
                items.push({
                    id: a.id,
                    domain: 'architecture',
                    bikeTags: normalizeBikeTags(a.bikeModel || bikeKey),
                    keywords: `${bikeKey} ${a.architecturePrinciple} ${a.description} ${a.engineeringRationale || ''}`
                        .toLowerCase()
                        .split(/[^a-z0-9]+/)
                        .filter((w) => w.length > 2),
                    summary: `[${bikeKey} Chassis/Engine] ${a.architecturePrinciple}: ${a.description} Takeaway: ${a.engineeringRationale || a.howItManifests?.handlingCharacteristic || ''}`.trim(),
                });
            }
        }
    }

    if (Array.isArray(suspensionCompatibility)) {
        for (const s of suspensionCompatibility as any[]) {
            const firstOpt = Array.isArray(s.compatibleOptions) && s.compatibleOptions[0]
                ? `Upgrade option: ${s.compatibleOptions[0].brand} ${s.compatibleOptions[0].model} (${s.compatibleOptions[0].compatibility}).`
                : '';
            items.push({
                id: s.id,
                domain: 'suspension',
                bikeTags: normalizeBikeTags(s.targetBike),
                keywords: `${s.targetBike} ${s.sourceComponent} fork suspension preload damping spring ${firstOpt}`
                    .toLowerCase()
                    .split(/[^a-z0-9]+/)
                    .filter((w) => w.length > 2),
                summary: `[${s.targetBike} Suspension] Stock: ${s.sourceComponent} (${s.oem?.forkTravel || ''}mm travel). ${firstOpt}`.trim(),
            });
        }
    }

    if (Array.isArray(terrainTuning)) {
        for (const t of terrainTuning as any[]) {
            const afr = t.tuningParameters?.fuelMap?.afrRatio ? `Target AFR: ${t.tuningParameters.fuelMap.afrRatio}.` : '';
            const gearing = t.tuningParameters?.gearing?.rationale ? `Gearing: ${t.tuningParameters.gearing.rationale}.` : '';
            const psi = t.tuningParameters?.tirePressure
                ? `Tyre PSI: Front ${t.tuningParameters.tirePressure.frontPsi}, Rear ${t.tuningParameters.tirePressure.rearPsi}.`
                : '';
            items.push({
                id: t.id,
                domain: 'terrain',
                bikeTags: normalizeBikeTags(t.bikeModel),
                keywords: `${t.bikeModel} ${t.terrain} ${t.environmentalConditions?.primaryChallenge || ''} tuning altitude mountain heat city`
                    .toLowerCase()
                    .split(/[^a-z0-9]+/)
                    .filter((w) => w.length > 2),
                summary: `[${t.bikeModel} ${t.terrain} Setup] Challenge: ${t.environmentalConditions?.primaryChallenge || ''}. ${afr} ${gearing} ${psi}`.trim(),
            });
        }
    }

    return items;
})();

/**
 * Retrieve up to `limit` verified engineering snippets matching the user's message and optional bike hint.
 */
export function queryEngineeringKnowledge(userMessage: string, bikeHint?: string, limit = 3): KnowledgeSnippet[] {
    const queryLower = `${userMessage} ${bikeHint || ''}`.toLowerCase();
    const tokens = queryLower.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    if (tokens.length === 0) return [];

    const scored = INDEX.map((item) => {
        let score = 0;
        for (const tag of item.bikeTags) {
            if (queryLower.includes(tag)) score += 6;
        }
        for (const tok of tokens) {
            if (item.keywords.includes(tok)) score += 2;
        }
        return { item, score };
    })
        .filter((entry) => entry.score >= 4)
        .sort((a, b) => b.score - a.score);

    return scored.slice(0, limit).map((s) => s.item);
}

/**
 * Format retrieved engineering knowledge for Mansi's LLM system context.
 */
export function retrieveEngineeringContext(userMessage: string, bikeHint?: string): string {
    const hits = queryEngineeringKnowledge(userMessage, bikeHint, 3);
    if (hits.length === 0) return '';

    return [
        '=== MOTOFIT 2 TECHNICAL ENGINEERING VAULT (USE IF RELEVANT) ===',
        ...hits.map((h) => `- ${h.summary}`),
        '=== END TECHNICAL VAULT ===',
    ].join('\n');
}
