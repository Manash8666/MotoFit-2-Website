'use server';

import OpenAI from 'openai';
import { logMansiExperience } from './mansi-learning';
import { getSeasonalIntel } from './mansi-seasonal-intel';
import { generateMansiAutonomousReply } from '@/services/mansi/nlp/autonomous-cortex';
import { retrieveEngineeringContext } from '@/services/mansi/knowledge-engine';
import { formatCatalogHitsForFallback, retrievePartsStoreContext } from '@/services/mansi/parts-intel';
import { WazuhSecurityEngine } from '@/services/mansi/security/wazuh-siem';
import { checkRateLimit, getCallerIdentifier } from '@/lib/security/rate-limit';
import { sanitizePlainText } from '@/lib/security/sanitize';

const KEYS = {
    OPENAI: process.env.OPENAI_API_KEY,
    OPENROUTER: process.env.OPENROUTER_API_KEY,
    DEEPSEEK: process.env.DEEPSEEK_API_KEY,
    QWEN: process.env.DASHSCOPE_API_KEY || process.env.QWEN_API_KEY,
    SARVAM: process.env.SARVAM_API_KEY,
    HELICONE: process.env.HELICONE_API_KEY,
    PORTKEY: process.env.PORTKEY_API_KEY,
    OLLAMA: process.env.OLLAMA_API_KEY,
    OLLAMA_HOST: process.env.OLLAMA_HOST,
    BONSAI: process.env.BONSAI_API_KEY,
    BONSAI_HOST: process.env.BONSAI_HOST,
};

const MODELS = {
    DEEPSEEK_V3: 'deepseek/deepseek-chat',
    QWEN_72B: 'qwen/qwen-2.5-72b-instruct',
    GEMINI_FALLBACK: 'google/gemini-2.0-flash-001',
    OPENAI_FALLBACK: 'openai/gpt-4o-mini',
    QWEN_CODER: 'qwen/qwen-2.5-coder-32b-instruct',
    OPENROUTER_FREE: 'openrouter/free',
    NATIVE_OPENAI: 'gpt-4o-mini',
    SARVAM: 'sarvam-m',
    OLLAMA_QWEN: 'qwen2.5:7b',
};

const PROVIDER_TIMEOUT_MS = 8500;

function cleanModelReply(raw: string): string {
    return raw
        .replace(/<think>[\s\S]*?<\/think>/g, '')
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/<[^>]+>/g, '')
        .trim();
}

export async function chatWithMansiBrain(
    conversationHistory: Array<{ role: string; content: string }>,
    contextType: 'chat' | 'learning' = 'chat'
) {
    const caller = getCallerIdentifier();
    if (contextType === 'chat') {
        const limit = checkRateLimit('mansi-chat', caller, 30, 60 * 1000);
        if (!limit.allowed) {
            return {
                success: true,
                text: `Arre slow down yaar! Let the engine cool for ${limit.retryAfterSec} seconds, phir aage baat karte hain.`,
                model_used: 'RATE_LIMIT_GUARD',
                error: null,
            };
        }
    }

    // Clone messages so caller array is never mutated
    const sanitizedHistory = (Array.isArray(conversationHistory) ? conversationHistory : [])
        .slice(-10)
        .map((m) => ({
            role: m.role === 'system' || m.role === 'assistant' ? m.role : 'user',
            content: m.role === 'system' ? String(m.content || '') : sanitizePlainText(m.content, 1500),
        }));

    const lastUserMessage = sanitizedHistory.filter((m) => m.role === 'user').pop()?.content || '';

    // Inbound security inspection (prompt injection / XSS / SQLi heuristics)
    if (contextType === 'chat' && lastUserMessage) {
        const securityCheck = WazuhSecurityEngine.inspectInboundPayload(lastUserMessage, { ip: caller });
        if (!securityCheck.isSafe && securityCheck.threatScore >= 9) {
            return {
                success: true,
                text: "Bas dost! Bike mechanical work aur tuning ke baare mein kuch bhi poocho, par ye system tricks MotoFit 2 pe nahi chalenge. Apni bike ka issue batao, solve kar dete hain.",
                model_used: 'WAZUH_SIEM_GUARDRAIL',
                error: null,
            };
        }
    }

    // Inject seasonal intelligence + curated engineering JSON knowledge
    const systemIdx = sanitizedHistory.findIndex((m) => m.role === 'system');
    if (systemIdx !== -1) {
        const additions: string[] = [];
        const seasonal = getSeasonalIntel();
        if (seasonal) additions.push(seasonal);

        const techVault = retrieveEngineeringContext(lastUserMessage);
        if (techVault) additions.push(techVault);

        const partsVault = retrievePartsStoreContext(lastUserMessage);
        if (partsVault) additions.push(partsVault);

        if (additions.length > 0) {
            sanitizedHistory[systemIdx] = {
                ...sanitizedHistory[systemIdx],
                content: `${sanitizedHistory[systemIdx].content}\n\n${additions.join('\n\n')}`,
            };
        }
    }

    const recordLog = (reply: string, model: string) => {
        // Fire-and-forget non-blocking log
        logMansiExperience(lastUserMessage, reply, model).catch(() => {});
    };

    // 1. Direct DeepSeek Native API
    if (KEYS.DEEPSEEK) {
        try {
            const client = new OpenAI({
                baseURL: 'https://api.deepseek.com',
                apiKey: KEYS.DEEPSEEK,
                timeout: PROVIDER_TIMEOUT_MS,
                maxRetries: 0,
            });
            const completion = await client.chat.completions.create({
                model: 'deepseek-chat',
                messages: sanitizedHistory as any,
                temperature: 0.8,
                max_tokens: 550,
            });
            const reply = cleanModelReply(completion.choices[0]?.message?.content || '');
            if (reply) {
                recordLog(reply, 'DEEPSEEK/deepseek-chat');
                return { success: true, text: reply, model_used: 'DEEPSEEK/deepseek-chat', error: null };
            }
        } catch (e: any) {
            console.warn(`[Mansi Brain] Direct DeepSeek failed: ${e?.message}`);
        }
    }

    // 2. Direct Qwen DashScope API
    if (KEYS.QWEN) {
        try {
            const client = new OpenAI({
                baseURL: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
                apiKey: KEYS.QWEN,
                timeout: PROVIDER_TIMEOUT_MS,
                maxRetries: 0,
            });
            const completion = await client.chat.completions.create({
                model: 'qwen-plus',
                messages: sanitizedHistory as any,
                temperature: 0.8,
                max_tokens: 550,
            });
            const reply = cleanModelReply(completion.choices[0]?.message?.content || '');
            if (reply) {
                recordLog(reply, 'QWEN/qwen-plus');
                return { success: true, text: reply, model_used: 'QWEN/qwen-plus', error: null };
            }
        } catch (e: any) {
            console.warn(`[Mansi Brain] Direct Qwen failed: ${e?.message}`);
        }
    }

    // 3. OpenRouter Priority Chain (fast, grounded models first with strict timeout)
    if (KEYS.OPENROUTER) {
        const openRouterModels = [
            MODELS.DEEPSEEK_V3,
            MODELS.QWEN_72B,
            MODELS.GEMINI_FALLBACK,
            MODELS.OPENAI_FALLBACK,
            MODELS.QWEN_CODER,
            MODELS.OPENROUTER_FREE,
        ];

        const client = new OpenAI({
            baseURL: 'https://openrouter.ai/api/v1',
            apiKey: KEYS.OPENROUTER,
            timeout: PROVIDER_TIMEOUT_MS,
            maxRetries: 0,
            defaultHeaders: {
                'HTTP-Referer': 'https://motofit2.in',
                'X-Title': 'MotoFit 2 Mansi',
            },
        });

        for (const targetModel of openRouterModels) {
            try {
                const completion = await client.chat.completions.create({
                    model: targetModel,
                    messages: sanitizedHistory as any,
                    temperature: 0.82,
                    max_tokens: 550,
                });
                const reply = cleanModelReply(completion.choices[0]?.message?.content || '');
                if (reply) {
                    recordLog(reply, `OR/${targetModel}`);
                    return { success: true, text: reply, model_used: `OR/${targetModel}`, error: null };
                }
            } catch (e: any) {
                console.warn(`[Mansi Brain] OR ${targetModel} issue: ${e?.message}`);
            }
        }
    }

    // 4. Native OpenAI Fallback
    if (KEYS.OPENAI) {
        try {
            const client = new OpenAI({
                apiKey: KEYS.OPENAI,
                timeout: PROVIDER_TIMEOUT_MS,
                maxRetries: 0,
            });
            const completion = await client.chat.completions.create({
                model: MODELS.NATIVE_OPENAI,
                messages: sanitizedHistory as any,
                temperature: 0.82,
                max_tokens: 550,
            });
            const reply = cleanModelReply(completion.choices[0]?.message?.content || '');
            if (reply) {
                recordLog(reply, `OPENAI/${MODELS.NATIVE_OPENAI}`);
                return { success: true, text: reply, model_used: `OPENAI/${MODELS.NATIVE_OPENAI}`, error: null };
            }
        } catch (e: any) {
            console.warn(`[Mansi Brain] OpenAI fallback failed: ${e?.message}`);
        }
    }

    // 5. Sarvam AI Fallback (Indic)
    if (KEYS.SARVAM) {
        try {
            const client = new OpenAI({
                baseURL: 'https://api.sarvam.ai/v1',
                apiKey: KEYS.SARVAM,
                timeout: PROVIDER_TIMEOUT_MS,
                maxRetries: 0,
            });
            const completion = await client.chat.completions.create({
                model: MODELS.SARVAM,
                messages: sanitizedHistory as any,
                temperature: 0.7,
                max_tokens: 500,
            });
            const reply = cleanModelReply(completion.choices[0]?.message?.content || '');
            if (reply) {
                recordLog(reply, 'SARVAM-M');
                return { success: true, text: reply, model_used: 'SARVAM-M', error: null };
            }
        } catch (e: any) {
            console.warn(`[Mansi Brain] Sarvam failed: ${e?.message}`);
        }
    }

    // 6. Local / Hosted Ollama
    if (KEYS.OLLAMA_HOST) {
        try {
            const host = KEYS.OLLAMA_HOST.endsWith('/') ? KEYS.OLLAMA_HOST : `${KEYS.OLLAMA_HOST}/`;
            const client = new OpenAI({
                baseURL: `${host}v1`,
                apiKey: KEYS.OLLAMA || 'ollama',
                timeout: PROVIDER_TIMEOUT_MS,
                maxRetries: 0,
            });
            const completion = await client.chat.completions.create({
                model: MODELS.OLLAMA_QWEN,
                messages: sanitizedHistory as any,
            });
            const reply = cleanModelReply(completion.choices[0]?.message?.content || '');
            if (reply) {
                recordLog(reply, `OLLAMA/${MODELS.OLLAMA_QWEN}`);
                return { success: true, text: reply, model_used: `OLLAMA/${MODELS.OLLAMA_QWEN}`, error: null };
            }
        } catch (e: any) {
            console.warn(`[Mansi Brain] Ollama failed: ${e?.message}`);
        }
    }

    // 7. JSON Structured Fallback (Knowledge Hub)
    const rawLast = sanitizedHistory[sanitizedHistory.length - 1]?.content || '';
    if (rawLast.includes('JSON')) {
        const FALLBACK_FAQS = {
            faqs: [
                { category: 'SURVIVAL', question: 'Engine heating in Ahmedabad traffic?', answer: 'Visat traffic is brutal. Use Motul 7100 10W50. It handles 45°C heat better than mineral oil.', icon: '🔥' },
                { category: 'MODS', question: 'Is exhaust modification legal?', answer: 'Keep the dB killer installed for city roads and make sure AFR is tuned.', icon: '🔧' },
                { category: 'MAINTENANCE', question: 'Best chain lube for dust?', answer: 'Clean with O-ring safe solvent and lubricate every 500 km so road dust does not grind links.', icon: '⛓️' },
            ],
            learned_concepts: ['Synthetics', 'Chain Maintenance', 'dB Killer'],
        };
        return { success: true, text: JSON.stringify(FALLBACK_FAQS), model_used: 'simulation-json', error: null };
    }

    // 8. Upgraded Autonomous Mechanical Cortex Fallback
    const queryForFallback = lastUserMessage || rawLast;
    let autonomousText = generateMansiAutonomousReply(queryForFallback, sanitizedHistory);
    const catalogHits = formatCatalogHitsForFallback(queryForFallback);
    if (catalogHits && !/cannot quote|guesswork quotes/i.test(autonomousText)) {
        autonomousText = `${autonomousText}\n\n${catalogHits}`;
    }
    recordLog(autonomousText, 'MANSI_AUTONOMOUS_CORTEX');
    return {
        success: true,
        text: autonomousText,
        model_used: 'MANSI_AUTONOMOUS_CORTEX',
        error: null,
    };
}
