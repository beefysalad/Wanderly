import { SITE_URL } from "@/src/lib/app-info";

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

interface EmailParts {
  subject: string;
  /** The grey line an inbox shows after the subject. */
  preview: string;
  heading: string;
  paragraphs: string[];
  button: { label: string; url: string };
  /** Small print under the button. */
  note: string;
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FONT = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif";

/**
 * Every Wanderly email: the logo on navy, a solid orange block with the heading, then the message on paper.
 * Tables and inline styles, because that is all some mail apps (Outlook above all) understand.
 */
export function buildEmail({ subject, preview, heading, paragraphs, button, note }: EmailParts): EmailContent {
  const url = escapeHtml(button.url);
  const body = paragraphs
    .map((text) => `<p style="margin:0 0 16px;${FONT};font-size:16px;line-height:1.55;color:#1e293b">${escapeHtml(text)}</p>`)
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#020617">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#020617"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:0 4px 20px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td><img src="${SITE_URL}/icon-192.png" width="40" height="40" alt="" style="display:block;border:0;border-radius:10px"></td>
<td style="padding-left:12px;${FONT};font-size:22px;font-weight:700;line-height:1.1;letter-spacing:-0.5px;color:#f8fafc">Wanderly<br><span style="font-size:13px;font-weight:400;letter-spacing:0;color:#94a3b8">by Patrick</span></td>
</tr></table>
</td></tr>
<tr><td bgcolor="#f97316" style="padding:44px 28px 26px;border-radius:26px 26px 0 0">
<h1 style="margin:0;${FONT};font-size:36px;line-height:1.05;font-weight:700;letter-spacing:-1px;color:#160c02">${escapeHtml(heading)}</h1>
</td></tr>
<tr><td bgcolor="#f8fafc" style="padding:28px 28px 30px;border-radius:0 0 26px 26px">
${body}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0 24px"><tr><td bgcolor="#fbbf24" style="border-radius:99px">
<a href="${url}" style="display:inline-block;padding:15px 28px;${FONT};font-size:16px;font-weight:700;color:#160c02;text-decoration:none">${escapeHtml(button.label)}</a>
</td></tr></table>
<p style="margin:0;${FONT};font-size:14px;line-height:1.5;color:#475569">${escapeHtml(note)}</p>
</td></tr>
<tr><td style="padding:20px 4px 0;${FONT};font-size:13px;line-height:1.5;color:#94a3b8">
Sent by <a href="${SITE_URL}" style="color:#cbd5e1">Wanderly</a> about your account. <a href="${SITE_URL}/privacy" style="color:#cbd5e1">Privacy</a>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`;

  const text = [heading, ...paragraphs, `${button.label}: ${button.url}`, note, `Wanderly, ${SITE_URL}`].join("\n\n");
  return { subject, html, text };
}
