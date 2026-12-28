import { NextResponse } from "next/server";
import { Resend } from "resend";
import { saveLead, type Lead } from "@/lib/redis";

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

function normalizeLang(raw: unknown): "fr" | "en" | "es" | null {
  if (raw === "fr" || raw === "en" || raw === "es") return raw;
  return null;
}

async function generateAiInsights(data: {
  name: string;
  service?: string;
  budget?: string;
  message: string;
}): Promise<{ aiSummary: string; aiDraftReply: string }> {
  const fallback = {
    aiSummary: `Demande de ${data.name}${data.service ? ` (${data.service})` : ""} : ${data.message.slice(0, 120)}${data.message.length > 120 ? "..." : ""}`,
    aiDraftReply: `Bonjour ${data.name},\n\nMerci pour votre message concernant ${data.service || "votre projet"}. J'ai bien pris connaissance de votre demande et je reviens vers vous très rapidement avec une proposition adaptée.\n\nCordialement,\nEmmanuel — Hart Projects`,
  };

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return fallback;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'Tu es l’assistant concierge d’Emmanuel (Hart Projects, agence web & digitale). Réponds uniquement en JSON valide avec exactement deux clés : "aiSummary" (résumé ultra-concis du besoin client en 1 phrase) et "aiDraftReply" (brouillon de réponse professionnelle, chaleureuse et prête à envoyer au client en français, signée Emmanuel — Hart Projects).',
          },
          {
            role: "user",
            content: `Client: ${data.name}\nService: ${data.service || "Non précisé"}\nBudget: ${data.budget || "Non précisé"}\nMessage: ${data.message}`,
          },
        ],
      }),
    });

    if (!res.ok) return fallback;
    const json = await res.json();
    const content = json.choices?.[0]?.message?.content;
    if (!content) return fallback;

    const parsed = JSON.parse(content);
    return {
      aiSummary: typeof parsed.aiSummary === "string" && parsed.aiSummary.trim() ? parsed.aiSummary.trim() : fallback.aiSummary,
      aiDraftReply: typeof parsed.aiDraftReply === "string" && parsed.aiDraftReply.trim() ? parsed.aiDraftReply.trim() : fallback.aiDraftReply,
    };
  } catch {
    return fallback;
  }
}

async function sendNtfyAlert(lead: Lead, lang: string | null): Promise<void> {
  const topic = process.env.NTFY_TOPIC?.trim();
  if (!topic) return;

  const baseUrl = (process.env.NTFY_SERVER_URL || "https://ntfy.sh").replace(/\/+$/, "");
  const endpoint = `${baseUrl}/${encodeURIComponent(topic)}`;

  const headers: Record<string, string> = {
    Title: `Nouveau lead : ${lead.name}`,
    Priority: "high",
    Tags: "briefcase,sparkles",
    Markdown: "yes",
  };

  const token = process.env.NTFY_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  const body = [
    lead.aiSummary,
    `Email: ${lead.email} | Tel: ${lead.phone || "N/A"} | Budget: ${lead.budget || "N/A"}`,
    `Langue: ${(lang || "auto").toUpperCase()}`,
  ].join("\n");

  try {
    await fetch(endpoint, {
      method: "POST",
      headers,
      body,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (err) {
    console.error("Erreur notification ntfy:", err);
  } finally {
    clearTimeout(timeout);
  }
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

    const body = await request.json().catch(() => null);

    // Honeypot : si un champ caché "website" est rempli, on simule un succès sans envoyer d'e-mail
    if (typeof body?.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ success: true });
    }

    const rawName = typeof body?.name === "string" ? stripLineBreaks(body.name) : "";
    const rawEmail = typeof body?.email === "string" ? stripLineBreaks(body.email) : "";
    const rawPhone = typeof body?.phone === "string" ? stripLineBreaks(body.phone) : "";
    const rawService = typeof body?.service === "string" ? stripLineBreaks(body.service) : "";
    const rawBudget = typeof body?.budget === "string" ? stripLineBreaks(body.budget) : "";
    const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";
    const requestedLang = normalizeLang(body?.lang);

    if (!rawName || !rawEmail || !rawMessage) {
      return NextResponse.json(
        { error: "Tous les champs sont requis." },
        { status: 400 }
      );
    }

    if (
      rawName.length > MAX_SHORT_FIELD_LENGTH ||
      rawEmail.length > MAX_SHORT_FIELD_LENGTH ||
      rawPhone.length > MAX_SHORT_FIELD_LENGTH ||
      rawService.length > MAX_SHORT_FIELD_LENGTH ||
      rawBudget.length > MAX_SHORT_FIELD_LENGTH ||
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

    const { aiSummary, aiDraftReply } = await generateAiInsights({
      name: rawName,
      service: rawService || undefined,
      budget: rawBudget || undefined,
      message: rawMessage,
    });

    const lead: Lead = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      name: rawName,
      email: rawEmail,
      phone: rawPhone || undefined,
      service: rawService || undefined,
      budget: rawBudget || undefined,
      message: rawMessage,
      aiSummary,
      aiDraftReply,
      status: "nouveau",
    };

    await saveLead(lead);
    await sendNtfyAlert(lead, requestedLang);

    const apiKey = process.env.RESEND_API_KEY;
    let sendData: unknown = null;

    if (apiKey) {
      const safeNameHtml = escapeHtml(rawName);
      const safeEmailHtml = escapeHtml(rawEmail);
      const safePhoneHtml = escapeHtml(rawPhone || "Non renseigné");
      const safeServiceHtml = escapeHtml(rawService || "Non renseigné");
      const safeBudgetHtml = escapeHtml(rawBudget || "Non renseigné");
      const safeSummaryHtml = escapeHtml(aiSummary);
      const safeMessageHtml = escapeHtml(rawMessage).replace(/\n/g, "<br />");

      const resend = new Resend(apiKey);
      const fromAddress =
        process.env.EMAIL_FROM || "Notification Hart Projects <onboarding@resend.dev>";
      const toAddress = process.env.EMAIL_TO || "emmanueltshim06@gmail.com";

      const { data, error: sendError } = await resend.emails.send({
        from: fromAddress,
        to: toAddress,
        replyTo: rawEmail,
        subject: `Nouveau message de ${rawName} depuis Hart Projects`,
        html: `
          <h2>Nouveau message reçu</h2>
          <p><strong>Nom :</strong> ${safeNameHtml}</p>
          <p><strong>E-mail :</strong> ${safeEmailHtml}</p>
          <p><strong>Téléphone :</strong> ${safePhoneHtml}</p>
          <p><strong>Service :</strong> ${safeServiceHtml}</p>
          <p><strong>Budget :</strong> ${safeBudgetHtml}</p>
          <p><strong>Résumé IA :</strong> ${safeSummaryHtml}</p>
          <p><strong>Message :</strong></p>
          <blockquote style="background: #f9f9f9; padding: 10px; border-left: 4px solid #ccc;">
            ${safeMessageHtml}
          </blockquote>
        `,
      });

      if (sendError) {
        console.error("Erreur Resend API:", sendError);
      } else {
        sendData = data;
      }
    }

    return NextResponse.json({ success: true, leadId: lead.id, data: sendData });
  } catch (error: unknown) {
    console.error("Erreur POST /api/contact:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors de l'envoi du message." },
      { status: 500 }
    );
  }
}