export type Lang = "fr" | "en" | "es";

export function detectBrowserLang(): Lang {
  if (typeof window === "undefined") return "fr";
  const saved = window.localStorage.getItem("hart_lang");
  if (saved === "fr" || saved === "en" || saved === "es") return saved;

  const browser = (window.navigator.language || "fr").toLowerCase();
  if (browser.startsWith("en")) return "en";
  if (browser.startsWith("es")) return "es";
  return "fr";
}

export const HART_UI: Record<
  Lang,
  {
    welcome: string;
    placeholder: string;
    send: string;
    reduce: string;
    loading: string;
    memoryActive: string;
    leadSaved: string;
    title: string;
    quickReplies: Array<{ label: string; prompt: string }>;
  }
> = {
  fr: {
    welcome:
      "Salutations. Je suis Hart, concierge et qualificateur de projets pour Hart Projects. Comment puis-je vous accompagner sur vos ambitions numériques ou techniques ?",
    placeholder: "Décrivez votre projet...",
    send: "Envoyer",
    reduce: "Réduire",
    loading: "Hart analyse votre demande...",
    memoryActive: "Mémoire active",
    leadSaved: "✓ Demande enregistrée dans la mémoire Hart et transmise.",
    title: "Ouvrir le concierge Hart",
    quickReplies: [
      {
        label: "Sur-Mesure Web",
        prompt: "Je souhaite discuter d’un projet Sur-Mesure Web (site ou application).",
      },
      {
        label: "Script Python / C",
        prompt: "J’ai besoin d’un script ou d’une automatisation en Python ou en C.",
      },
      {
        label: "Étude / Devis",
        prompt: "Je voudrais une étude de faisabilité ou un devis sur mesure.",
      },
      {
        label: "Mission ponctuelle",
        prompt: "J’ai une mission technique rapide (débogage, API, déploiement).",
      },
    ],
  },
  en: {
    welcome:
      "Greetings. I am Hart, project concierge and qualifier for Hart Projects. How can I assist you with your digital or technical goals?",
    placeholder: "Describe your project...",
    send: "Send",
    reduce: "Minimize",
    loading: "Hart is analyzing your request...",
    memoryActive: "Active memory",
    leadSaved: "✓ Request saved in Hart memory and forwarded.",
    title: "Open Hart concierge",
    quickReplies: [
      {
        label: "Custom Web",
        prompt: "I would like to discuss a Custom Web project (website or app).",
      },
      {
        label: "Python / C Script",
        prompt: "I need a script or automation in Python or C.",
      },
      {
        label: "Study / Quote",
        prompt: "I would like a feasibility study or a custom quote.",
      },
      {
        label: "Quick task",
        prompt: "I have a quick technical task (debugging, API, deployment).",
      },
    ],
  },
  es: {
    welcome:
      "Saludos. Soy Hart, concierge y calificador de proyectos de Hart Projects. ¿Cómo puedo ayudarte con tus objetivos digitales o técnicos?",
    placeholder: "Describe tu proyecto...",
    send: "Enviar",
    reduce: "Minimizar",
    loading: "Hart está analizando tu solicitud...",
    memoryActive: "Memoria activa",
    leadSaved: "✓ Solicitud guardada en la memoria de Hart y enviada.",
    title: "Abrir el concierge Hart",
    quickReplies: [
      {
        label: "Web a Medida",
        prompt: "Quiero hablar sobre un proyecto Web a Medida (sitio o aplicación).",
      },
      {
        label: "Script Python / C",
        prompt: "Necesito un script o automatización en Python o C.",
      },
      {
        label: "Estudio / Presupuesto",
        prompt: "Me gustaría un estudio de viabilidad o un presupuesto a medida.",
      },
      {
        label: "Tarea puntual",
        prompt: "Tengo una tarea técnica rápida (depuración, API, despliegue).",
      },
    ],
  },
};