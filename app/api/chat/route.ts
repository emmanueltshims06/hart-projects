import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Le tableau de messages est requis." },
        { status: 400 }
      );
    }

    const formattedMessages = messages.map((m: any) => ({
      role: m.role === "model" ? "assistant" : m.role,
      content: m.content,
    }));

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
  } catch (error: any) {
    console.error("Erreur OpenAI API:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors du traitement de votre demande." },
      { status: 500 }
    );
  }
}