"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import HartChat from "./components/HartChat";
import { detectBrowserLang, type Lang } from "@/lib/i18n";

type ServiceId = "web" | "script" | "etude";

interface ServiceDetail {
  id: ServiceId;
  code: string;
  title: string;
  formValue: string;
  shortDesc: string;
  tagline: string;
  overview: string;
  deliverables: string[];
  stack: string[];
  useCases: string[];
  process: string[];
}

interface PageCopy {
  introTag: string;
  introSubtitle: string;
  initInterface: string;
  coreVersion: string;
  navIntro: string;
  navHome: string;
  navServices: string;
  navAbout: string;
  homeBadge: string;
  homeTitle: string;
  homeDesc: string;
  homeAccessServices: string;
  homeTalkHart: string;
  servicesTitle: string;
  servicesDesc: string;
  moduleLabel: string;
  moduleOpen: string;
  moduleActive: string;
  closeSheet: string;
  exploreModule: string;
  specsPrefix: string;
  closeBtn: string;
  overviewTitle: string;
  deliverablesTitle: string;
  useCasesTitle: string;
  processTitle: string;
  stepPrefix: string;
  startWithHart: string;
  conciergeTitle: string;
  conciergeDesc: string;
  conciergeSuccess: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  serviceTypeLabel: string;
  needDescLabel: string;
  needDescPlaceholder: string;
  submitConcierge: string;
  aboutTitle: string;
  aboutDesc: string;
  contactSuccess: string;
  contactNamePlaceholder: string;
  contactEmailPlaceholder: string;
  subjectPlaceholder: string;
  contactMessagePlaceholder: string;
  sendMessage: string;
  openHart: string;
  hartDirectQuestion: string;
  loadingSystem: string;
  loadingModule: string;
  loadingIntro: string;
  loadingSpace: string;
  loadingHome: string;
  loadingServices: string;
  loadingAbout: string;
  sendError: string;
  genericError: string;
  services: ServiceDetail[];
}

const PAGE_COPY: Record<Lang, PageCopy> = {
  fr: {
    introTag: "System Interface & Platform",
    introSubtitle: "Ingénierie, Développement Logiciel",
    initInterface: "Initialiser l'interface",
    coreVersion: "NOYAU V1.0",
    navIntro: "Intro",
    navHome: "Accueil",
    navServices: "Services",
    navAbout: "À Propos & Contact",
    homeBadge: "Hart Projects v1.0",
    homeTitle: "Architecture Logicielle & Solutions Sur Mesure",
    homeDesc:
      "Organisation dirigée par le Maître (Emmanuel Solomo) et orchestrée par Hart. Explorez nos modules techniques et formalisez vos besoins.",
    homeAccessServices: "Accéder aux Services",
    homeTalkHart: "Parler à Hart",
    servicesTitle: "Services et conciergerie Hart",
    servicesDesc:
      "Cliquez sur un module ci-dessous pour explorer ses spécifications détaillées, ses livrables et sa méthodologie avant examen par le Maître.",
    moduleLabel: "Module",
    moduleOpen: "Ouvert",
    moduleActive: "Module Actif",
    closeSheet: "Fermer la fiche",
    exploreModule: "Explorer ce module",
    specsPrefix: "Spécifications Techniques — Module",
    closeBtn: "Fermer",
    overviewTitle: "Présentation Globale",
    deliverablesTitle: "Ce qui est inclus & Livrables",
    useCasesTitle: "Cas d'application concrets",
    processTitle: "Déroulement de la mission",
    stepPrefix: "ÉTAPE",
    startWithHart: "Démarrer ce module avec Hart",
    conciergeTitle: "Soumettre un projet à la Conciergerie Hart",
    conciergeDesc:
      "Renseignez vos spécifications ci-dessous. Hart se chargera de structurer votre demande pour transmission.",
    conciergeSuccess:
      "✓ Demande reçue et enregistrée par le noyau Hart. Transmission imminente au Maître.",
    nameLabel: "Votre Nom / Entité",
    namePlaceholder: "Ex: John Doe",
    emailLabel: "E-mail de contact",
    serviceTypeLabel: "Type de prestation",
    needDescLabel: "Description du besoin",
    needDescPlaceholder: "Décrivez vos objectifs, délais et contraintes...",
    submitConcierge: "Transmettre à la Conciergerie",
    aboutTitle: "À Propos & Contact",
    aboutDesc:
      "Contactez directement l'équipe Hart Projects ou ouvrez la discussion instantanée avec Hart.",
    contactSuccess: "✓ Message envoyé avec succès.",
    contactNamePlaceholder: "Votre nom",
    contactEmailPlaceholder: "Votre e-mail",
    subjectPlaceholder: "Sujet",
    contactMessagePlaceholder: "Votre message...",
    sendMessage: "Envoyer le message",
    openHart: "Ouvrir Hart",
    hartDirectQuestion: "J'ai une question directe pour Hart Projects.",
    loadingSystem: "INITIALISATION DU SYSTÈME...",
    loadingModule: "CHARGEMENT DU MODULE...",
    loadingIntro: "RETOUR À L'INTRO...",
    loadingSpace: "INITIALISATION DE L'ESPACE...",
    loadingHome: "INITIALISATION : ACCUEIL HART...",
    loadingServices: "CHARGEMENT : SERVICES & CONCIERGERIE...",
    loadingAbout: "CHARGEMENT : À PROPOS & CONTACTS...",
    sendError: "Erreur lors de l'envoi du message.",
    genericError: "Une erreur est survenue.",
    services: [
      {
        id: "web",
        code: "01",
        title: "Sur-Mesure Web",
        formValue: "Sur-Mesure Web",
        shortDesc: "Conception d'une application ou d'un site complet.",
        tagline: "Plateformes web modernes, rapides, sécurisées et orientées conversion.",
        overview:
          "Conception intégrale d'applications web et de sites vitrines ou métiers haute performance. Chaque interface est pensée sur mesure pour offrir une expérience fluide sur ordinateur comme sur mobile, avec une architecture back-end robuste et évolutive.",
        deliverables: [
          "Interface responsive sur mesure (mobile, tablette, ordinateur)",
          "Architecture Full-Stack Next.js / React avec routes API sécurisées",
          "Intégration d'assistants IA, formulaires intelligents et automatisations e-mail",
          "Optimisation SEO technique, performances et déploiement cloud HTTPS",
        ],
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "API REST / IA", "Vercel"],
        useCases: [
          "Site vitrine premium ou portfolio d'agence / marque",
          "Plateforme SaaS, espace client ou tableau de bord métier",
          "Intégration d'un concierge IA connecté à vos services",
        ],
        process: [
          "Cadrage des fonctionnalités et maquettage de l'expérience utilisateur",
          "Développement front-end, back-end et sécurisation des accès",
          "Tests multi-écrans et mise en production sur domaine personnalisé",
        ],
      },
      {
        id: "script",
        code: "02",
        title: "Script Python / C",
        formValue: "Script Python / C",
        shortDesc: "Développement de scripts et structures algorithmiques.",
        tagline: "Automatisation, calcul haute performance et logique système sur mesure.",
        overview:
          "Développement de programmes, scripts d'automatisation et moteurs algorithmiques en Python ou en C. Idéal pour éliminer les tâches répétitives, manipuler des volumes de données ou concevoir des briques logicielles rapides et fiables.",
        deliverables: [
          "Code source propre, structuré, commenté et maintenable",
          "Scripts d'automatisation, de traitement de fichiers ou d'extraction de données",
          "Implémentation d'algorithmes optimisés et gestion rigoureuse de la mémoire (C)",
          "Documentation d'installation et guide d'exécution pas à pas",
        ],
        stack: ["Python 3", "Langage C", "Structures de données", "Automatisation", "CLI / API"],
        useCases: [
          "Automatisation de workflows, rapports ou traitements par lots",
          "Calcul scientifique, simulation ou résolution algorithmique",
          "Outils en ligne de commande (CLI) et utilitaires système légers",
        ],
        process: [
          "Analyse des entrées/sorties attendues et des contraintes de performance",
          "Conception algorithmique, codage et gestion des cas limites",
          "Tests de fiabilité, optimisation et livraison avec notice d'utilisation",
        ],
      },
      {
        id: "etude",
        code: "03",
        title: "Étude Globale",
        formValue: "Étude Globale",
        shortDesc: "Analyse complète de faisabilité technique.",
        tagline: "Vision stratégique, choix d'architecture et feuille de route avant lancement.",
        overview:
          "Accompagnement complet en amont de votre projet pour transformer une idée brute en plan d'exécution concret. Nous évaluons la faisabilité technique, sélectionnons les meilleures technologies et structurons les étapes de développement.",
        deliverables: [
          "Dossier d'architecture logicielle et recommandations technologiques",
          "Découpage fonctionnel détaillé (MVP vs évolutions futures)",
          "Identification des risques techniques, coûts d'infrastructure et sécurisation",
          "Feuille de route claire prête à être exécutée",
        ],
        stack: ["Architecture Système", "Audit Technique", "Modélisation", "Sécurité & Scalabilité"],
        useCases: [
          "Lancement d'un nouveau produit numérique nécessitant un cadrage solide",
          "Refonte ou modernisation d'une application existante",
          "Validation technique avant investissement ou développement complet",
        ],
        process: [
          "Entretien de qualification approfondi via Hart et examen par le Maître",
          "Audit des besoins, comparaison des scénarios techniques et chiffrage",
          "Restitution du plan d'action détaillé et lancement possible en réalisation",
        ],
      },
    ],
  },
  en: {
    introTag: "System Interface & Platform",
    introSubtitle: "Engineering, Software Development",
    initInterface: "Initialize interface",
    coreVersion: "CORE V1.0",
    navIntro: "Intro",
    navHome: "Home",
    navServices: "Services",
    navAbout: "About & Contact",
    homeBadge: "Hart Projects v1.0",
    homeTitle: "Software Architecture & Custom Solutions",
    homeDesc:
      "Led by the Founder (Emmanuel Solomo) and orchestrated by Hart. Explore our technical modules and formalize your requirements.",
    homeAccessServices: "Access Services",
    homeTalkHart: "Talk to Hart",
    servicesTitle: "Services & Hart Concierge",
    servicesDesc:
      "Click a module below to explore its technical specifications, deliverables, and methodology before review.",
    moduleLabel: "Module",
    moduleOpen: "Open",
    moduleActive: "Active Module",
    closeSheet: "Close sheet",
    exploreModule: "Explore module",
    specsPrefix: "Technical Specifications — Module",
    closeBtn: "Close",
    overviewTitle: "Overview",
    deliverablesTitle: "Included & Deliverables",
    useCasesTitle: "Concrete Use Cases",
    processTitle: "Mission Workflow",
    stepPrefix: "STEP",
    startWithHart: "Start this module with Hart",
    conciergeTitle: "Submit a project to Hart Concierge",
    conciergeDesc:
      "Provide your specifications below. Hart will structure your request for transmission.",
    conciergeSuccess:
      "✓ Request received and recorded by the Hart core. Transmission to the Founder is imminent.",
    nameLabel: "Your Name / Entity",
    namePlaceholder: "e.g. John Doe",
    emailLabel: "Contact Email",
    serviceTypeLabel: "Service Type",
    needDescLabel: "Project Description",
    needDescPlaceholder: "Describe your goals, timelines, and constraints...",
    submitConcierge: "Send to Concierge",
    aboutTitle: "About & Contact",
    aboutDesc:
      "Contact the Hart Projects team directly or open an instant chat with Hart.",
    contactSuccess: "✓ Message sent successfully.",
    contactNamePlaceholder: "Your name",
    contactEmailPlaceholder: "Your email",
    subjectPlaceholder: "Subject",
    contactMessagePlaceholder: "Your message...",
    sendMessage: "Send message",
    openHart: "Open Hart",
    hartDirectQuestion: "I have a direct question for Hart Projects.",
    loadingSystem: "INITIALIZING SYSTEM...",
    loadingModule: "LOADING MODULE...",
    loadingIntro: "RETURNING TO INTRO...",
    loadingSpace: "INITIALIZING WORKSPACE...",
    loadingHome: "INITIALIZING: HART HOME...",
    loadingServices: "LOADING: SERVICES & CONCIERGE...",
    loadingAbout: "LOADING: ABOUT & CONTACTS...",
    sendError: "Error while sending the message.",
    genericError: "An error occurred.",
    services: [
      {
        id: "web",
        code: "01",
        title: "Custom Web",
        formValue: "Sur-Mesure Web",
        shortDesc: "Design of a complete application or website.",
        tagline: "Modern, fast, secure web platforms built for conversion.",
        overview:
          "End-to-end design of high-performance web applications, showcases, and business platforms. Every interface is tailored for seamless desktop and mobile UX with a resilient, scalable backend.",
        deliverables: [
          "Responsive custom UI (mobile, tablet, desktop)",
          "Full-Stack Next.js / React architecture with secured API routes",
          "AI concierge integration, smart forms, and email automations",
          "Technical SEO, performance optimization, and HTTPS cloud deployment",
        ],
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "REST / AI API", "Vercel"],
        useCases: [
          "Premium showcase site or agency/brand portfolio",
          "SaaS platform, client portal, or operations dashboard",
          "AI concierge connected to your workflows",
        ],
        process: [
          "Feature scoping and user experience wireframing",
          "Frontend/backend engineering and access security",
          "Cross-device QA and production launch on custom domain",
        ],
      },
      {
        id: "script",
        code: "02",
        title: "Python / C Scripts",
        formValue: "Script Python / C",
        shortDesc: "Development of scripts and algorithmic structures.",
        tagline: "Automation, high-performance compute, and custom system logic.",
        overview:
          "Development of programs, automation scripts, and algorithmic engines in Python or C. Ideal for eliminating repetitive tasks, processing datasets, or building fast, reliable software components.",
        deliverables: [
          "Clean, structured, documented, and maintainable source code",
          "Automation scripts, file processors, or data extractors",
          "Optimized algorithms with strict memory management (C)",
          "Installation notes and step-by-step execution guide",
        ],
        stack: ["Python 3", "C Language", "Data Structures", "Automation", "CLI / API"],
        useCases: [
          "Workflow automation, reporting, or batch processing",
          "Scientific computing, simulations, or algorithmic solvers",
          "CLI tools and lightweight system utilities",
        ],
        process: [
          "Input/output specification and performance constraints review",
          "Algorithm design, implementation, and edge-case handling",
          "Reliability testing, optimization, and delivery with docs",
        ],
      },
      {
        id: "etude",
        code: "03",
        title: "Global Study",
        formValue: "Étude Globale",
        shortDesc: "Comprehensive technical feasibility analysis.",
        tagline: "Strategic vision, architecture choices, and roadmap before launch.",
        overview:
          "Upstream guidance to turn a raw idea into an actionable execution plan. We evaluate technical feasibility, select the right stack, and structure delivery milestones.",
        deliverables: [
          "Software architecture brief and technology recommendations",
          "Detailed functional breakdown (MVP vs. future iterations)",
          "Risk assessment, infrastructure cost estimates, and security plan",
          "Execution-ready roadmap",
        ],
        stack: ["System Architecture", "Technical Audit", "Modeling", "Security & Scalability"],
        useCases: [
          "Launching a new digital product needing strong framing",
          "Refactoring or modernizing an existing application",
          "Technical validation prior to investment or full build",
        ],
        process: [
          "Qualification session via Hart and Founder review",
          "Requirements audit, scenario comparison, and scoping",
          "Action plan delivery with optional transition to build",
        ],
      },
    ],
  },
  es: {
    introTag: "System Interface & Platform",
    introSubtitle: "Ingeniería, Desarrollo de Software",
    initInterface: "Inicializar interfaz",
    coreVersion: "NÚCLEO V1.0",
    navIntro: "Intro",
    navHome: "Inicio",
    navServices: "Servicios",
    navAbout: "Acerca de y Contacto",
    homeBadge: "Hart Projects v1.0",
    homeTitle: "Arquitectura de Software y Soluciones a Medida",
    homeDesc:
      "Organización dirigida por el Fundador (Emmanuel Solomo) y orquestada por Hart. Explora nuestros módulos técnicos y formaliza tus necesidades.",
    homeAccessServices: "Acceder a Servicios",
    homeTalkHart: "Hablar con Hart",
    servicesTitle: "Servicios y conserjería Hart",
    servicesDesc:
      "Haz clic en un módulo para explorar sus especificaciones técnicas, entregables y metodología antes de la revisión.",
    moduleLabel: "Módulo",
    moduleOpen: "Abierto",
    moduleActive: "Módulo Activo",
    closeSheet: "Cerrar ficha",
    exploreModule: "Explorar módulo",
    specsPrefix: "Especificaciones Técnicas — Módulo",
    closeBtn: "Cerrar",
    overviewTitle: "Presentación General",
    deliverablesTitle: "Incluido y Entregables",
    useCasesTitle: "Casos de uso concretos",
    processTitle: "Desarrollo de la misión",
    stepPrefix: "PASO",
    startWithHart: "Iniciar este módulo con Hart",
    conciergeTitle: "Enviar un proyecto a la Conserjería Hart",
    conciergeDesc:
      "Completa tus especificaciones abajo. Hart estructurará tu solicitud para su envío.",
    conciergeSuccess:
      "✓ Solicitud recibida y registrada por el núcleo Hart. Envío inminente al Fundador.",
    nameLabel: "Tu Nombre / Entidad",
    namePlaceholder: "Ej.: John Doe",
    emailLabel: "Correo de contacto",
    serviceTypeLabel: "Tipo de servicio",
    needDescLabel: "Descripción de la necesidad",
    needDescPlaceholder: "Describe tus objetivos, plazos y restricciones...",
    submitConcierge: "Enviar a Conserjería",
    aboutTitle: "Acerca de y Contacto",
    aboutDesc:
      "Contacta directamente con el equipo de Hart Projects o abre el chat instantáneo con Hart.",
    contactSuccess: "✓ Mensaje enviado con éxito.",
    contactNamePlaceholder: "Tu nombre",
    contactEmailPlaceholder: "Tu correo",
    subjectPlaceholder: "Asunto",
    contactMessagePlaceholder: "Tu mensaje...",
    sendMessage: "Enviar mensaje",
    openHart: "Abrir Hart",
    hartDirectQuestion: "Tengo una pregunta directa para Hart Projects.",
    loadingSystem: "INICIALIZANDO SISTEMA...",
    loadingModule: "CARGANDO MÓDULO...",
    loadingIntro: "VOLVIENDO A LA INTRO...",
    loadingSpace: "INICIALIZANDO ESPACIO...",
    loadingHome: "INICIALIZANDO: INICIO HART...",
    loadingServices: "CARGANDO: SERVICIOS Y CONSERJERÍA...",
    loadingAbout: "CARGANDO: ACERCA DE Y CONTACTO...",
    sendError: "Error al enviar el mensaje.",
    genericError: "Ocurrió un error.",
    services: [
      {
        id: "web",
        code: "01",
        title: "Web a Medida",
        formValue: "Sur-Mesure Web",
        shortDesc: "Diseño de una aplicación o sitio web completo.",
        tagline: "Plataformas web modernas, rápidas, seguras y orientadas a conversión.",
        overview:
          "Diseño integral de aplicaciones web y sitios corporativos o de negocio de alto rendimiento. Cada interfaz se adapta con fluidez a escritorio y móvil con un backend robusto y escalable.",
        deliverables: [
          "Interfaz responsiva a medida (móvil, tablet, escritorio)",
          "Arquitectura Full-Stack Next.js / React con rutas API seguras",
          "Integración de asistentes IA, formularios inteligentes y automatizaciones",
          "SEO técnico, rendimiento y despliegue en la nube con HTTPS",
        ],
        stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "API REST / IA", "Vercel"],
        useCases: [
          "Sitio corporativo premium o portafolio de agencia/marca",
          "Plataforma SaaS, portal de clientes o panel operativo",
          "Conserje IA conectado a tus servicios",
        ],
        process: [
          "Definición de funcionalidades y wireframes de experiencia",
          "Desarrollo frontend/backend y seguridad de accesos",
          "Pruebas multi-dispositivo y despliegue en dominio propio",
        ],
      },
      {
        id: "script",
        code: "02",
        title: "Script Python / C",
        formValue: "Script Python / C",
        shortDesc: "Desarrollo de scripts y estructuras algorítmicas.",
        tagline: "Automatización, cómputo de alto rendimiento y lógica de sistema.",
        overview:
          "Desarrollo de programas, scripts de automatización y motores algorítmicos en Python o C. Ideal para eliminar tareas repetitivas, procesar datos o crear piezas rápidas y fiables.",
        deliverables: [
          "Código fuente limpio, estructurado, comentado y mantenible",
          "Scripts de automatización, procesado de archivos o extracción",
          "Algoritmos optimizados y gestión estricta de memoria (C)",
          "Guía de instalación y ejecución paso a paso",
        ],
        stack: ["Python 3", "Lenguaje C", "Estructuras de datos", "Automatización", "CLI / API"],
        useCases: [
          "Automatización de flujos, reportes o procesos por lotes",
          "Cálculo científico, simulaciones o resolución algorítmica",
          "Herramientas CLI y utilidades ligeras del sistema",
        ],
        process: [
          "Análisis de entradas/salidas y restricciones de rendimiento",
          "Diseño algorítmico, codificación y casos límite",
          "Pruebas de fiabilidad, optimización y entrega documentada",
        ],
      },
      {
        id: "etude",
        code: "03",
        title: "Estudio Global",
        formValue: "Étude Globale",
        shortDesc: "Análisis completo de viabilidad técnica.",
        tagline: "Visión estratégica, arquitectura y hoja de ruta antes del lanzamiento.",
        overview:
          "Acompañamiento previo para convertir una idea en un plan de ejecución concreto. Evaluamos viabilidad técnica, elegimos la pila adecuada y estructuramos las fases.",
        deliverables: [
          "Documento de arquitectura de software y recomendaciones",
          "Desglose funcional detallado (MVP vs. evoluciones futuras)",
          "Riesgos técnicos, estimación de infraestructura y seguridad",
          "Hoja de ruta lista para ejecutar",
        ],
        stack: ["Arquitectura de Sistemas", "Auditoría Técnica", "Modelado", "Seguridad y Escalabilidad"],
        useCases: [
          "Lanzar un producto digital con base sólida",
          "Refactorizar o modernizar una aplicación existente",
          "Validación técnica previa a inversión o desarrollo",
        ],
        process: [
          "Cualificación con Hart y revisión del Fundador",
          "Auditoría de requisitos, escenarios y estimación",
          "Entrega del plan de acción con opción de ejecución",
        ],
      },
    ],
  },
};

const ILLUSTRATIONS: Record<ServiceId, string> = {
  web: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
  script: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
  etude: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
};

function HartLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="hartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="38"
        stroke="#374151"
        strokeWidth="1"
        strokeDasharray="4 4"
        className="animate-[spin_40s_linear_infinite]"
      />
      <path d="M25 50L50 25L75 50L50 75Z" stroke="url(#hartGrad)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="50" r="12" fill="url(#hartGrad)" />
      <circle cx="50" cy="50" r="4" fill="white" />
    </svg>
  );
}

function TransitionOverlay({
  isTransitioning,
  loadingText,
}: {
  isTransitioning: boolean;
  loadingText: string;
}) {
  return (
    <div
      className={`fixed inset-0 z-50 bg-[#0b0b0b] flex flex-col items-center justify-center transition-opacity duration-300 pointer-events-none ${
        isTransitioning ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-25%] left-[15%] w-[2px] h-[80vh] bg-gradient-to-b from-transparent via-white/90 to-cyan-400/50 rotate-[25deg] animate-[ultraSmoothStar_7s_infinite]" />
        <div className="absolute top-[-25%] left-[55%] w-[2.5px] h-[90vh] bg-gradient-to-b from-transparent via-pink-400/90 to-blue-400/80 rotate-[25deg] animate-[ultraSmoothStar_5s_infinite_1.5s]" />
        <div className="absolute top-[-25%] left-[85%] w-[2px] h-[75vh] bg-gradient-to-b from-transparent via-purple-400/80 to-transparent rotate-[25deg] animate-[ultraSmoothStar_9s_infinite_3s]" />
      </div>
      <div className="relative z-10 flex flex-col items-center space-y-6 px-4 text-center">
        <HartLogo className="w-14 h-14 sm:w-16 sm:h-16 animate-pulse" />
        <div className="text-[11px] sm:text-xs uppercase tracking-[0.25em] sm:tracking-[0.3em] font-mono text-indigo-300 animate-pulse">
          {loadingText}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("fr");
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<"accueil" | "services" | "about">("accueil");
  const [selectedService, setSelectedService] = useState<ServiceId | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loadingText, setLoadingText] = useState(PAGE_COPY.fr.loadingSystem);

  const serviceDetailRef = useRef<HTMLDivElement | null>(null);
  const serviceFormRef = useRef<HTMLDivElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const endTransitionTimerRef = useRef<number | null>(null);

  const copy = PAGE_COPY[lang];
  const servicesData = copy.services;

  const [serviceForm, setServiceForm] = useState({
    name: "",
    email: "",
    projectType: "Sur-Mesure Web",
    message: "",
  });
  const [serviceSubmitted, setServiceSubmitted] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let saved: Lang | null = null;
      try {
        const raw = window.localStorage.getItem("hart_lang");
        if (raw === "fr" || raw === "en" || raw === "es") {
          saved = raw;
        }
      } catch {
        // Ignorer
      }
      const detected = saved ?? detectBrowserLang();
      setLang(detected);
      setLoadingText(PAGE_COPY[detected].loadingSystem);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
      if (endTransitionTimerRef.current !== null) window.clearTimeout(endTransitionTimerRef.current);
    };
  }, []);

  const changeLang = (next: Lang) => {
    setLang(next);
    try {
      window.localStorage.setItem("hart_lang", next);
    } catch {
      // Ignorer
    }
    window.dispatchEvent(new CustomEvent("hart:lang", { detail: { lang: next } }));
  };

  const triggerTransitionWithText = useCallback(
    (tab: "accueil" | "services" | "about", introMode: boolean, customText: string) => {
      if (tab === activeTab && showIntro === introMode && !isTransitioning) return;

      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
      if (endTransitionTimerRef.current !== null) window.clearTimeout(endTransitionTimerRef.current);

      setLoadingText(customText);
      setIsTransitioning(true);

      transitionTimerRef.current = window.setTimeout(() => {
        setActiveTab(tab);
        setShowIntro(introMode);

        const state = { tab, showIntro: introMode };
        const url = introMode ? "/" : `#${tab}`;
        window.history.pushState(state, "", url);

        endTransitionTimerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
        }, 300);
      }, 450);
    },
    [activeTab, showIntro, isTransitioning]
  );

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const currentCopy = PAGE_COPY[lang];
      if (event.state && event.state.tab !== undefined) {
        triggerTransitionWithText(
          event.state.tab,
          event.state.showIntro ?? false,
          currentCopy.loadingModule
        );
      } else {
        triggerTransitionWithText("accueil", true, currentCopy.loadingIntro);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [lang, triggerTransitionWithText]);

  const navigateTo = (tab: "accueil" | "services" | "about", introMode: boolean) => {
    let text = copy.loadingSpace;
    if (tab === "accueil") text = copy.loadingHome;
    if (tab === "services") text = copy.loadingServices;
    if (tab === "about") text = copy.loadingAbout;
    if (introMode) text = copy.loadingSystem;

    triggerTransitionWithText(tab, introMode, text);
  };

  const handleSelectService = (service: ServiceDetail) => {
    if (selectedService === service.id) {
      setSelectedService(null);
      return;
    }
    setSelectedService(service.id);
    setServiceForm((prev) => ({ ...prev, projectType: service.formValue }));

    setTimeout(() => {
      serviceDetailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 80);
  };

  const handleStartProjectWithService = (service: ServiceDetail) => {
    setServiceSubmitted(false);
    setServiceForm((prev) => ({ ...prev, projectType: service.formValue }));

    const initialPrompt =
      lang === "en"
        ? `I just explored module ${service.code}. ${service.title} and want to start it with Hart.`
        : lang === "es"
        ? `Acabo de explorar el módulo ${service.code}. ${service.title} y quiero iniciarlo con Hart.`
        : `Je viens d'explorer le module ${service.code}. ${service.title} et je veux le démarrer avec Hart.`;

    window.dispatchEvent(
      new CustomEvent("hart:open", {
        detail: {
          serviceTitle: `${service.code}. ${service.title}`,
          initialPrompt,
          autoSend: true,
        },
      })
    );
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: serviceForm.name,
          email: serviceForm.email,
          lang,
          message: `[Conciergerie Hart] Type de prestation : ${serviceForm.projectType}\n\nMessage :\n${serviceForm.message}`,
        }),
      });

      if (response.ok) {
        setServiceSubmitted(true);
      } else {
        alert(copy.sendError);
      }
    } catch (error) {
      console.error(error);
      alert(copy.genericError);
    }
  };

  const handleContactsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactForm.name,
          email: contactForm.email,
          lang,
          message: `[Contact Direct - Sujet : ${contactForm.subject}]\n\nMessage :\n${contactForm.message}`,
        }),
      });

      if (response.ok) {
        setContactSubmitted(true);
      } else {
        alert(copy.sendError);
      }
    } catch (error) {
      console.error(error);
      alert(copy.genericError);
    }
  };

  const activeServiceData = servicesData.find((s) => s.id === selectedService) || null;

  return (
    <main className="min-h-dvh bg-[#0b0b0b] text-zinc-100 font-sans selection:bg-pink-500 selection:text-white relative overflow-x-hidden">
      <TransitionOverlay isTransitioning={isTransitioning} loadingText={loadingText} />

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-25%] left-[8%] w-[1.5px] h-[80vh] bg-gradient-to-b from-transparent via-white/90 to-cyan-400/50 rotate-[25deg] animate-[ultraSmoothStar_7s_infinite]" />
        <div className="absolute top-[-25%] left-[32%] w-[1.5px] h-[70vh] bg-gradient-to-b from-transparent via-indigo-300/85 to-transparent rotate-[25deg] animate-[ultraSmoothStar_11s_infinite_2s]" />
        <div className="absolute top-[-25%] left-[58%] w-[2.5px] h-[90vh] bg-gradient-to-b from-transparent via-pink-400/90 to-blue-400/80 rotate-[25deg] animate-[ultraSmoothStar_5s_infinite_1.5s]" />
        <div className="absolute top-[-25%] left-[82%] w-[2px] h-[75vh] bg-gradient-to-b from-transparent via-purple-400/80 to-transparent rotate-[25deg] animate-[ultraSmoothStar_9s_infinite_3s]" />
      </div>

      {showIntro && (
        <div className="fixed inset-0 z-50 bg-[#0b0b0b] backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-6">
          <div className="space-y-5 sm:space-y-6 max-w-xl w-full flex flex-col items-center text-center">
            <div className="relative p-4 sm:p-6">
              <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
              <div className="relative hover:scale-110 transition-transform duration-500">
                <HartLogo className="w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 drop-shadow-[0_0_30px_rgba(99,102,241,0.7)]" />
              </div>
            </div>

            <span className="text-[10px] sm:text-xs uppercase tracking-[0.25em] sm:tracking-[0.4em] text-indigo-400 font-bold animate-pulse">
              {copy.introTag}
            </span>

            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400 uppercase tracking-tight break-words">
              HART PROJECTS
            </h1>

            <p className="text-slate-400 text-xs sm:text-sm md:text-base tracking-wide max-w-md">
              {copy.introSubtitle}
            </p>

            <button
              onClick={() => navigateTo("accueil", false)}
              className="mt-4 sm:mt-6 px-6 sm:px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all duration-300 shadow-[0_10px_30px_rgba(79,70,229,0.5)] flex items-center gap-3 text-xs sm:text-sm group cursor-pointer"
            >
              {copy.initInterface} &rarr;
            </button>
          </div>
        </div>
      )}

      <nav className="sticky top-0 z-40 backdrop-blur-md bg-[#0b0b0b]/90 border-b border-zinc-800/50 px-4 sm:px-8 py-3 sm:py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2.5 sm:gap-4">
          <button
            onClick={() => navigateTo("accueil", false)}
            className="flex items-center gap-2.5 sm:gap-3 group text-left cursor-pointer shrink-0"
          >
            <HartLogo className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <div>
              <span className="text-xs font-semibold tracking-tight text-white block">HART PROJECTS</span>
              <span className="text-[9px] text-zinc-500 block">{copy.coreVersion}</span>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 sm:gap-x-8 text-[11px] sm:text-xs font-medium tracking-wide">
            <button
              onClick={() => navigateTo("accueil", true)}
              className="text-zinc-400 hover:text-white transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              &larr; {copy.navIntro}
            </button>
            <button
              onClick={() => navigateTo("accueil", false)}
              className={`transition cursor-pointer whitespace-nowrap ${
                activeTab === "accueil" ? "text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              {copy.navHome}
            </button>
            <button
              onClick={() => navigateTo("services", false)}
              className={`transition cursor-pointer whitespace-nowrap ${
                activeTab === "services" ? "text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              {copy.navServices}
            </button>
            <button
              onClick={() => navigateTo("about", false)}
              className={`transition cursor-pointer whitespace-nowrap ${
                activeTab === "about" ? "text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              {copy.navAbout}
            </button>

            <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/70 p-0.5 text-[10px]">
              {(["fr", "en", "es"] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => changeLang(code)}
                  className={`px-2 py-0.5 rounded uppercase cursor-pointer transition ${
                    lang === code
                      ? "bg-indigo-600 text-white font-bold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 relative z-10 min-h-[75vh]">
        {activeTab === "accueil" && (
          <div className="space-y-8 sm:space-y-12 animate-fadeInScale">
            <div className="max-w-3xl space-y-4 sm:space-y-6">
              <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold text-indigo-300 border border-indigo-900/60 bg-indigo-950/60">
                {copy.homeBadge}
              </span>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
                {copy.homeTitle}
              </h2>
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                {copy.homeDesc}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => navigateTo("services", false)}
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm transition shadow-lg shadow-indigo-600/20 cursor-pointer"
                >
                  {copy.homeAccessServices} &rarr;
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("hart:open", {
                        detail: {
                          initialPrompt:
                            lang === "en"
                              ? "Hello Hart, I would like to discuss a project with you."
                              : lang === "es"
                              ? "Hola Hart, me gustaría hablar sobre un proyecto contigo."
                              : "Bonjour Hart, je souhaite discuter d'un projet avec vous.",
                          autoSend: true,
                        },
                      })
                    )
                  }
                  className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-zinc-700 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-100 font-medium text-xs sm:text-sm transition cursor-pointer"
                >
                  {copy.homeTalkHart}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "services" && (
          <div className="space-y-8 sm:space-y-10 animate-fadeInScale">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">{copy.servicesTitle}</h2>
              <p className="text-zinc-400 text-xs sm:text-sm">
                {copy.servicesDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {servicesData.map((service) => {
                const isSelected = selectedService === service.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => handleSelectService(service)}
                    aria-expanded={isSelected}
                    className={`text-left p-5 sm:p-6 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4 group ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-950/25 shadow-[0_0_30px_rgba(99,102,241,0.18)]"
                        : "border-zinc-800 bg-[#111111]/80 hover:border-zinc-600 hover:bg-[#151518]"
                    } backdrop-blur`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400">
                          {copy.moduleLabel} {service.code}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border ${
                            isSelected
                              ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-900 text-zinc-400"
                          }`}
                        >
                          {isSelected ? copy.moduleOpen : copy.moduleActive}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white">
                        {service.code}. {service.title}
                      </h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{service.shortDesc}</p>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                      <span>{isSelected ? copy.closeSheet : copy.exploreModule}</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        {isSelected ? "↑" : "→"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeServiceData && (
              <div
                ref={serviceDetailRef}
                className="p-5 sm:p-8 rounded-2xl border border-indigo-500/40 bg-gradient-to-b from-[#13131d] to-[#0f0f12] shadow-[0_20px_60px_rgba(0,0,0,0.6)] space-y-6 sm:space-y-8 animate-fadeInScale"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-zinc-800/80">
                  <div className="space-y-1.5">
                    <span className="inline-block text-[10px] font-mono uppercase tracking-[0.25em] text-indigo-400">
                      {copy.specsPrefix} {activeServiceData.code}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      {activeServiceData.code}. {activeServiceData.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-indigo-200/80">{activeServiceData.tagline}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    className="self-start text-xs px-3 py-1.5 rounded-lg border border-zinc-700 bg-zinc-900/90 text-zinc-300 hover:text-white hover:border-zinc-500 transition cursor-pointer shrink-0"
                  >
                    {copy.closeBtn} ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      {copy.overviewTitle}
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {activeServiceData.overview}
                    </p>
                  </div>

                  <div className="lg:col-span-5 relative group overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-1 shadow-[0_0_25px_rgba(99,102,241,0.15)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ILLUSTRATIONS[activeServiceData.id]}
                      alt={activeServiceData.title}
                      className="w-full h-auto object-cover rounded-lg transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none rounded-lg" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 sm:p-5 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      {copy.deliverablesTitle}
                    </h4>
                    <ul className="space-y-2.5 text-xs text-zinc-300">
                      {activeServiceData.deliverables.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="text-indigo-400 font-bold mt-0.5">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 sm:p-5 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      {copy.useCasesTitle}
                    </h4>
                    <ul className="space-y-2.5 text-xs text-zinc-300">
                      {activeServiceData.useCases.map((useCase, i) => (
                        <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="text-purple-400 font-bold mt-0.5">•</span>
                          <span>{useCase}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {copy.processTitle}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {activeServiceData.process.map((step, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-1.5"
                      >
                        <span className="text-[10px] font-mono text-indigo-400 font-bold">
                          {copy.stepPrefix} 0{i + 1}
                        </span>
                        <p className="text-xs text-zinc-300 leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {activeServiceData.stack.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 font-mono"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartProjectWithService(activeServiceData)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/25 cursor-pointer shrink-0"
                  >
                    {copy.startWithHart} &rarr;
                  </button>
                </div>
              </div>
            )}

            <div
              ref={serviceFormRef}
              className="p-5 sm:p-8 rounded-2xl border border-zinc-800 bg-[#111111]/80 backdrop-blur space-y-5 sm:space-y-6"
            >
              <h3 className="text-base sm:text-lg font-bold text-white">
                {copy.conciergeTitle}
              </h3>
              <p className="text-xs text-zinc-400">
                {copy.conciergeDesc}
              </p>

              {serviceSubmitted ? (
                <div className="p-4 rounded-xl bg-indigo-950/80 border border-indigo-700/50 text-indigo-200 text-sm animate-pulse">
                  {copy.conciergeSuccess}
                </div>
              ) : (
                <form onSubmit={handleServiceSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1">
                        {copy.nameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.name}
                        onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                        placeholder={copy.namePlaceholder}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1">
                        {copy.emailLabel}
                      </label>
                      <input
                        type="email"
                        required
                        value={serviceForm.email}
                        onChange={(e) => setServiceForm({ ...serviceForm, email: e.target.value })}
                        placeholder="john@example.com"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">
                      {copy.serviceTypeLabel}
                    </label>
                    <select
                      value={serviceForm.projectType}
                      onChange={(e) => setServiceForm({ ...serviceForm, projectType: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Sur-Mesure Web">{servicesData[0].title}</option>
                      <option value="Script Python / C">{servicesData[1].title}</option>
                      <option value="Étude Globale">{servicesData[2].title}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">
                      {copy.needDescLabel}
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={serviceForm.message}
                      onChange={(e) => setServiceForm({ ...serviceForm, message: e.target.value })}
                      placeholder={copy.needDescPlaceholder}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm transition cursor-pointer"
                  >
                    {copy.submitConcierge}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {activeTab === "about" && (
          <div className="space-y-8 animate-fadeInScale max-w-3xl">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">{copy.aboutTitle}</h2>
              <p className="text-zinc-400 text-xs sm:text-sm">
                {copy.aboutDesc}
              </p>
            </div>

            {contactSubmitted ? (
              <div className="p-4 rounded-xl bg-indigo-950/80 border border-indigo-700/50 text-indigo-200 text-sm">
                {copy.contactSuccess}
              </div>
            ) : (
              <form
                onSubmit={handleContactsSubmit}
                className="p-5 sm:p-8 rounded-2xl border border-zinc-800 bg-[#111111]/80 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder={copy.contactNamePlaceholder}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white"
                  />
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder={copy.contactEmailPlaceholder}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  placeholder={copy.subjectPlaceholder}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white"
                />
                <textarea
                  required
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder={copy.contactMessagePlaceholder}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white"
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition cursor-pointer"
                  >
                    {copy.sendMessage}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("hart:open", {
                          detail: {
                            initialPrompt: copy.hartDirectQuestion,
                            autoSend: true,
                          },
                        })
                      )
                    }
                    className="px-5 py-3 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-sm transition cursor-pointer"
                  >
                    {copy.openHart}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      <HartChat />
    </main>
  );
}