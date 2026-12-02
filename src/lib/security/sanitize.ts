/**
 * Security sanitization helpers for HTML blog content and plain user text inputs.
 */

const DANGEROUS_TAGS_REGEX = /<\s*(script|iframe|object|embed|applet|meta|link|style|form|input|button|textarea|select|svg)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|iframe|object|embed|applet|meta|link|base|frame|frameset)[^>]*\/?>/gi;
const EVENT_HANDLER_ATTRS = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const JAVASCRIPT_PROTOCOL_ATTRS = /(href|src|action|formaction|poster)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html)[^"']*\2/gi;
const JAVASCRIPT_PROTOCOL_UNQUOTED = /(href|src)\s*=\s*(?:javascript|vbscript):[^\s>]+/gi;

/**
 * Strips executable scripts, event handlers, and dangerous tags from HTML before rendering
 * or storing blog posts.
 */
export function sanitizeBlogHtml(html: string): string {
    if (!html || typeof html !== 'string') return '';
    return html
        .replace(DANGEROUS_TAGS_REGEX, '')
        .replace(EVENT_HANDLER_ATTRS, '')
        .replace(JAVASCRIPT_PROTOCOL_ATTRS, '$1="#"')
        .replace(JAVASCRIPT_PROTOCOL_UNQUOTED, '$1="#"');
}

/**
 * Strips HTML tags and control characters from plain text inputs.
 */
export function sanitizePlainText(value: unknown, maxLength = 500): string {
    if (typeof value !== 'string') return '';
    return value
        .replace(/<[^>]*>/g, '')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim()
        .slice(0, maxLength);
}
