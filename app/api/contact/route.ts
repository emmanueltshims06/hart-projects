import { NextResponse } from "next/server";
import { Resend } from "resend";

const MAX_SHORT_FIELD_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 3000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
const ipHits = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Trop de requêtes envoyées. Réessayez dans une minute." },
        { status: 429 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("RESEND_API_KEY is missing");
      return NextResponse.json(
        { error: "Service de messagerie indisponible." },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);

    // Honeypot : si un champ caché "website" est rempli, on simule un succès sans envoyer d'e-mail
    if (typeof body?.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ success: true });
    }

    const rawName = typeof body?.name === "string" ? stripLineBreaks(body.name) : "";
    const rawEmail = typeof body?.email === "string" ? stripLineBreaks(body.email) : "";
    const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";

    if (!rawName || !rawEmail || !rawMessage) {
      return NextResponse.json(
        { error: "Tous les champs sont requis." },
        { status: 400 }
      );
    }

    if (
      rawName.length > MAX_SHORT_FIELD_LENGTH ||
      rawEmail.length > MAX_SHORT_FIELD_LENGTH ||
      rawMessage.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        { error: "Un ou plusieurs champs dépassent la taille autorisée." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { error: "Adresse e-mail invalide." },
        { status: 400 }
      );
    }

    const safeNameHtml = escapeHtml(rawName);
    const safeEmailHtml = escapeHtml(rawEmail);
    const safeMessageHtml = escapeHtml(rawMessage).replace(/\n/g, "<br />");

    const resend = new Resend(apiKey);
    const fromAddress =
      process.env.EMAIL_FROM || "Notification Hart Projects <onboarding@resend.dev>";
    const toAddress = process.env.EMAIL_TO || "emmanueltshim06@gmail.com";

    const { data: sendData, error: sendError } = await resend.emails.send({
      from: fromAddress,
      to: toAddress,
      replyTo: rawEmail,
      subject: `Nouveau message de ${rawName} depuis Hart Projects`,
      html: `
        <h2>Nouveau message reçu</h2>
        <p><strong>Nom :</strong> ${safeNameHtml}</p>
        <p><strong>E-mail :</strong> ${safeEmailHtml}</p>
        <p><strong>Message :</strong></p>
        <blockquote style="background: #f9f9f9; padding: 10px; border-left: 4px solid #ccc;">
          ${safeMessageHtml}
        </blockquote>
      `,
    });

    if (sendError) {
      console.error("Erreur Resend API:", sendError);
      return NextResponse.json(
        { error: "Une erreur est survenue lors de l'envoi du message." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, data: sendData });
  } catch (error: unknown) {
    console.error("Erreur Resend API:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors de l'envoi du message." },
      { status: 500 }
    );
  }
}