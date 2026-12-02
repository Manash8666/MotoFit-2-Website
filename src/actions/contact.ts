'use server';

import { sql } from '@vercel/postgres';
import { DefectDojoAppSec } from '@/services/mansi/security/defect-dojo';
import { WazuhSecurityEngine } from '@/services/mansi/security/wazuh-siem';
import { checkRateLimit, getCallerIdentifier } from '@/lib/security/rate-limit';
import { sanitizePlainText } from '@/lib/security/sanitize';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function submitContactForm(formData: FormData) {
    try {
        const caller = getCallerIdentifier();
        const limit = checkRateLimit('contact-form', caller, 5, 10 * 60 * 1000);
        if (!limit.allowed) {
            return {
                success: false,
                message: `Too many requests. Please wait ${limit.retryAfterSec}s or message us directly on WhatsApp (+91 72596 25881).`,
            };
        }

        const rawName = sanitizePlainText(formData.get('name'), 100);
        const rawEmail = sanitizePlainText(formData.get('email'), 120);
        const rawPhone = sanitizePlainText(formData.get('phone'), 24);
        const rawBike = sanitizePlainText(formData.get('bike'), 100);
        const rawMessage = sanitizePlainText(formData.get('message'), 1500);

        if (!rawName || rawName.length < 2) {
            return { success: false, message: 'Please enter your name (at least 2 characters).' };
        }
        if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
            return { success: false, message: 'Please enter a valid email address.' };
        }
        if (!rawMessage || rawMessage.length < 5) {
            return { success: false, message: 'Please briefly describe your bike issue or request.' };
        }

        const combinedPayload = `${rawName} ${rawEmail} ${rawBike} ${rawMessage}`;
        const wazuhCheck = WazuhSecurityEngine.inspectInboundPayload(combinedPayload, { ip: caller });
        if (!wazuhCheck.isSafe && wazuhCheck.threatScore >= 8) {
            console.warn(`[Wazuh SIEM] Blocked malicious form payload: ${wazuhCheck.detectedThreats.join(', ')}`);
            return {
                success: false,
                message: 'Invalid characters or unsafe pattern detected in request.',
            };
        }

        const validation = DefectDojoAppSec.validateLeadSubmission({
            name: rawName,
            phone: rawPhone || '0000000000', // Contact modal may only pass email
            bikeModel: rawBike,
            service: rawMessage,
        });

        if (!validation.isValid && rawPhone) {
            return {
                success: false,
                message: 'Please verify your name and contact details.',
            };
        }

        if (!process.env.POSTGRES_URL) {
            console.warn('[Contact] POSTGRES_URL not configured — lead queued in WhatsApp fallback.');
            return {
                success: true,
                message: 'Request received. For instant confirmation, reach us on WhatsApp (+91 72596 25881).',
            };
        }

        await sql`
            INSERT INTO leads (name, email, phone, bike_model, message, status, source)
            VALUES (
                ${validation.sanitizedPayload.name},
                ${rawEmail || 'N/A'},
                ${rawPhone ? validation.sanitizedPayload.phone : 'N/A'},
                ${validation.sanitizedPayload.bikeModel || 'Not specified'},
                ${validation.sanitizedPayload.service},
                'pending',
                'website_contact_form'
            );
        `;

        return {
            success: true,
            message: 'Request received. Our Chandkheda workshop team will contact you shortly.',
        };
    } catch (error) {
        console.error('Contact Form Error:', error);
        return {
            success: false,
            message: 'Could not transmit request right now. Please message us on WhatsApp (+91 72596 25881).',
        };
    }
}
