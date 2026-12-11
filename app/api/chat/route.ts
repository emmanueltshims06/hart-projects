import { NextResponse } from "next/server";
import OpenAI from "openai";

const MAX_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 2000;

const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;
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

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is missing");
  }
  return new OpenAI({ apiKey });
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Trop de messages envoyés. Réessayez dans une minute." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const messages = body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Le tableau de messages est requis." },
        { status: 400 }
      );
    }

    const formattedMessages: Array<{
      role: "user" | "assistant";
      content: string;
    }> = messages
      .slice(-MAX_MESSAGES)
      .filter(
        (m: unknown): m is { role: string; content: string } =>
          typeof m === "object" &&
          m !== null &&
          typeof (m as { role?: unknown }).role === "string" &&
          typeof (m as { content?: unknown }).content === "string"
      )
      .map((m) => {
        const normalizedRole = m.role === "model" ? "assistant" : m.role;
        const safeRole: "user" | "assistant" =
          normalizedRole === "assistant" ? "assistant" : "user";

        return {
          role: safeRole,
          content: m.content.trim().slice(0, MAX_MESSAGE_LENGTH),
        };
      })
      .filter((m) => m.content.length > 0);

    if (formattedMessages.length === 0) {
      return NextResponse.json(
        { error: "Aucun message valide n'a été fourni." },
        { status: 400 }
      );
    }

    const openai = getOpenAIClient();

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Tu es Hart, l'assistant virtuel exclusif de Hart Projects. Tu es courtois, extrêmement professionnel, dynamique et concis. Tu représentes une agence/plateforme d'ingénierie et de développement logiciel sur-mesure. Ton rôle est d'orienter les clients, de répondre à leurs questions techniques ou commerciales, et de valoriser l'expertise de Hart Projects.",
        },
        ...formattedMessages,
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const reply =
      completion.choices[0]?.message?.content ||
      "Désolé, je n'ai pas pu générer de réponse.";

    return NextResponse.json({ reply });
  } catch (error: unknown) {
    console.error("Erreur OpenAI API:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors du traitement de votre demande." },
      { status: 500 }
    );
  }
}