import { imageBaseUrl } from "./utils/imageUrl";

// Ably connects over WebSocket or plain HTTP, and to a second domain when the first is unreachable.
const ABLY_SOURCES = ["ably.net", "ably-realtime.com"].flatMap((domain) => [`https://*.${domain}`, `wss://*.${domain}`]);

/**
 * Content-Security-Policy in REPORT-ONLY mode: violations show up in the browser console but
 * nothing is blocked. Switch the header name to Content-Security-Policy once it is quiet.
 */
function contentSecurityPolicy(): string {
  const images = imageBaseUrl();
  const connect = [
    "'self'",
    "https://*.googleapis.com",
    "https://*.firebaseio.com",
    "wss://*.firebaseio.com",
    ...ABLY_SOURCES,
    // Saving a payment QR code fetches the image.
    ...(images ? [images] : []),
  ];
  const pictures = ["https://res.cloudinary.com", "https://lh3.googleusercontent.com", ...(images ? [images] : [])];

  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    `img-src 'self' data: blob: ${pictures.join(" ")}`,
    `connect-src ${connect.join(" ")}`,
    "frame-src https://*.firebaseapp.com https://accounts.google.com https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "report-uri /api/csp-report",
  ].join("; ");
}

export function securityHeaders(): { key: string; value: string }[] {
  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy() },
  ];
}
