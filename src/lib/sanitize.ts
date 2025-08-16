
"use server";

/**
 * Escapes potentially dangerous HTML characters from a string.
 * @param str The string to escape.
 * @returns The escaped string.
 */
function escapeHtml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/**
 * Finds URLs in a string and wraps them in anchor tags.
 * This should be run *after* HTML has been escaped to prevent attribute injection.
 * @param text The text to linkify.
 * @returns A string with HTML anchor tags for URLs.
 */
function linkify(text: string): string {
    const urlRegex = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/ig;
    return text.replace(urlRegex, (url) => {
        // Since the text is already escaped, the URL we match will also be escaped.
        // We need to "unescape" it for the href attribute.
        const unescapedUrl = url.replace(/&amp;/g, '&');
        return `<a href="${unescapedUrl}" target="_blank" rel="noopener noreferrer" class="text-primary underline hover:text-primary/80">${url}</a>`;
    });
}

/**
 * Sanitizes a string by first escaping HTML characters and then converting valid URLs
 * into clickable links.
 * @param rawText The raw user input string.
 * @returns A sanitized string with safe, clickable links.
 */
export function sanitizeAndLinkify(rawText: string | null | undefined): string {
    if (!rawText) {
        return "";
    }
    const escapedText = escapeHtml(rawText);
    const linkifiedText = linkify(escapedText);
    return linkifiedText;
}
