'use server';

import OpenAI from 'openai';
import { sql } from '@vercel/postgres';
import { sanitizeBlogHtml, sanitizePlainText } from '@/lib/security/sanitize';
import { checkRateLimit, getCallerIdentifier } from '@/lib/security/rate-limit';

// Guaranteed local high-resolution motorcycle photography (zero broken third-party 404s)
const CURATED_IMAGES: Record<string, string> = {
    oil: "/images/parts/motul_oil.jpg",
    engine: "/images/gallery/pulsar-engine.png",
    dyno: "/images/genres/superbikes.jpg",
    exhaust: "/images/parts/titanium_exhaust.jpg",
    suspension: "/images/gallery/ktm-duke.png",
    accident: "/images/gallery/triumph-street.png",
    rebuild: "/images/gallery/re-interceptor.png",
    default: "/images/hero/ducati-panigale.png",
};

function pickBestImage(topic: string): string {
    const lower = topic.toLowerCase();
    for (const [key, url] of Object.entries(CURATED_IMAGES)) {
        if (key !== 'default' && lower.includes(key)) {
            return url;
        }
    }
    return CURATED_IMAGES.default;
}

export async function generateTrendingBlog(rawTopic: string) {
    const caller = getCallerIdentifier();
    const limit = checkRateLimit('blog-gen', caller, 3, 15 * 60 * 1000);
    if (!limit.allowed) {
        return { success: false, error: `Rate limit active. Please wait ${limit.retryAfterSec}s before generating another article.` };
    }

    const topic = sanitizePlainText(rawTopic, 200);
    if (!topic || topic.length < 5) {
        return { success: false, error: 'Please provide a valid motorcycle engineering topic.' };
    }

    const bestImageUrl = pickBestImage(topic);

    const prompt = `
# SYSTEM ROLE:
You are Mansi, the sharp 22-year-old Gujarati mechanic at MotoFit 2 in Chandkheda, Ahmedabad, co-authoring with Akshat Mohanty (Mechanical Engineer & Founder).

# MISSION:
Write an authoritative, 900+ word motorcycle engineering blog post about: "${topic}".
Structure:
1. Opening hook exposing common roadside mechanic myths and costly mistakes.
2. Summary Callout (<div style="background: rgba(255, 94, 26, 0.08); border-left: 4px solid #ff5e1a; padding: 1rem; margin: 1.5rem 0;">): A concise 50-word TL;DR answering the core technical question.
3. Problem & Root Cause: Explain why delaying maintenance or using roadside "jugaad" (loose hammering, counterfeit 20W40 oil, fake spark plugs) causes 10x more damage in Ahmedabad's 45°C summer heat and dust.
4. Engineering Breakdown: Precise technical explanation with exact specs (Torque in Nm, tolerances in mm, Motul 300V / 7100 viscosities, Dynojet 250i metrics).
5. Local Context: Relate directly to Ahmedabad roads (SG Highway, New CG Road, Visat circle thermal soak, monsoon riding).
6. Workshop Proof: Reference MotoFit 2 builds (235cc Big Bore Pulsar NS 200, RE 650 Twins valve shimming, KTM 390 heat optimization).
7. Workshop Booking Box (<div style="background: #111; border: 1px solid #ff5e1a; border-radius: 12px; padding: 1.5rem; margin-top: 2.5rem; text-align: center;">):
   - Mention the 1-Year Engine Guarantee on full overhauls.
   - Highlight code <strong>MOTOFIT-RIDER-5</strong> (5% off service).
   - Direct link: <a href="https://wa.me/917259625881?text=Hi%20Akshat,%20I%20read%20your%20blog%20about%20${encodeURIComponent(topic)}%20and%20want%20to%20book%20an%20inspection%20with%20code%20MOTOFIT-RIDER-5" style="display: inline-block; background: #ff5e1a; color: white; padding: 12px 24px; border-radius: 8px; font-weight: bold; text-decoration: none; margin-top: 10px;">WhatsApp Akshat to Book (+91 72596 25881)</a>
   - Mention Shop No 9, Kirtan Complex, Chandkheda, Ahmedabad.
8. FAQ Section: 3 structured Q&As at the end.

# FORMATTING:
Return ONLY a valid JSON object matching this schema exactly (no markdown code fences around the JSON, and NEVER use raw **markdown** inside HTML strings — use <strong> instead):
{
  "title": "Clear engineering title (under 65 chars)",
  "excerpt": "Concise 2-sentence mechanical summary",
  "tags": ["3-5 targeted tags"],
  "image": "${bestImageUrl}",
  "content": "Clean semantic HTML string with <h2>, <h3>, <p>, <ul>, <li>"
}`;

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
        return { success: false, error: 'Blog generation service is not configured.' };
    }

    const client = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey,
        timeout: 20000,
        maxRetries: 0,
        defaultHeaders: { "HTTP-Referer": "https://motofit2.in", "X-Title": "MotoFit Blog Engine" },
    });

    const MODEL_CHAIN = [
        "deepseek/deepseek-chat",
        "qwen/qwen-2.5-72b-instruct",
        "google/gemini-2.0-flash-001",
        "openai/gpt-4o-mini",
    ];

    let lastError = "Generation service busy";

    for (const model of MODEL_CHAIN) {
        try {
            const completion = await client.chat.completions.create({
                model,
                messages: [{ role: "system", content: prompt }],
                temperature: 0.72,
                max_tokens: 3400,
                response_format: { type: "json_object" },
            });

            let reply = completion.choices[0]?.message?.content;
            if (!reply) throw new Error("Empty generator response");

            reply = reply.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
            const data = JSON.parse(reply);

            const cleanTitle = sanitizePlainText(data.title || topic, 120);
            const cleanExcerpt = sanitizePlainText(data.excerpt || '', 300);
            const safeHtml = sanitizeBlogHtml(typeof data.content === 'string' ? data.content : '');

            if (!cleanTitle || !safeHtml) {
                throw new Error('Incomplete article payload');
            }

            const slug = cleanTitle
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)+/g, '');

            const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const wordCount = safeHtml.split(/\s+/).length;
            const readTime = Math.max(3, Math.ceil(wordCount / 200)) + " min read";
            const author = "Mansi & Akshat Mohanty";
            const safeTags = Array.isArray(data.tags)
                ? data.tags.slice(0, 5).map((t: unknown) => sanitizePlainText(t, 32)).filter(Boolean)
                : ['MotoFit 2', 'Engineering', 'Ahmedabad'];

            if (process.env.POSTGRES_URL) {
                await sql`
                    INSERT INTO mansi_blogs (slug, title, excerpt, author, date, read_time, image, tags, content)
                    VALUES (
                        ${slug},
                        ${cleanTitle},
                        ${cleanExcerpt},
                        ${author},
                        ${date},
                        ${readTime},
                        ${bestImageUrl},
                        ${JSON.stringify(safeTags)},
                        ${safeHtml}
                    )
                    ON CONFLICT (slug) DO UPDATE SET
                        title = EXCLUDED.title,
                        excerpt = EXCLUDED.excerpt,
                        content = EXCLUDED.content,
                        image = EXCLUDED.image,
                        tags = EXCLUDED.tags;
                `;
            }

            return { success: true, slug, title: cleanTitle };
        } catch (e: any) {
            lastError = e?.message || String(e);
            console.warn(`[Blog Engine] Model ${model} failed: ${lastError}`);
        }
    }

    return { success: false, error: 'Could not synthesize blog post right now. Please try again shortly.' };
}
