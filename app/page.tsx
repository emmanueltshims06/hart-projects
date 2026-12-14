"use client";

import { useState, useEffect, useRef } from "react";
import HartChat from "./components/HartChat";

type ServiceId = "web" | "script" | "etude";

interface ServiceDetail {
  id: ServiceId;
  code: string;
  title: string;
  formValue: string;
  shortDesc: string;
  tagline: string;
  overview: string;
  imageUrl: string; // Nouvelle propriété pour l'image
  deliverables: string[];
  stack: string[];
  useCases: string[];
  process: string[];
}

const SERVICES_DATA: ServiceDetail[] = [
  {
    id: "web",
    code: "01",
    title: "Sur-Mesure Web",
    formValue: "Sur-Mesure Web",
    shortDesc: "Conception d'une application ou d'un site complet.",
    tagline: "Plateformes web modernes, rapides, sécurisées et orientées conversion.",
    overview:
      "Conception intégrale d'applications web et de sites vitrines ou métiers haute performance. Chaque interface est pensée sur mesure pour offrir une expérience fluide sur ordinateur comme sur mobile, avec une architecture back-end robuste et évolutive.",
    imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80", // Optionnel de secours, ou ton illustration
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
    imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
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
    imageUrl: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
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
];

// Mapper les illustrations générées
const ILLUSTRATIONS: Record<ServiceId, string> = {
  web: "0xjpgx163e4e.jpg",
  script: "7xjpgx3e54f7.jpg",
  etude: "_v7Cq2vVZMF6VDPf.jpg",
};

export default function Home() {
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<"accueil" | "services" | "about">("accueil");
  const [selectedService, setSelectedService] = useState<ServiceId | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loadingText, setLoadingText] = useState("INITIALISATION DU SYSTÈME...");

  const serviceDetailRef = useRef<HTMLDivElement | null>(null);
  const serviceFormRef = useRef<HTMLDivElement | null>(null);

  // États pour les formulaires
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

  // Gestion de l'historique et des flèches du navigateur
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.tab !== undefined) {
        triggerTransitionWithText(
          event.state.tab,
          event.state.showIntro ?? false,
          "CHARGEMENT DU MODULE..."
        );
      } else {
        triggerTransitionWithText("accueil", true, "RETOUR À L'INTRO...");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Fonction de transition fluide avec écran d'initialisation stylé
  const triggerTransitionWithText = (
    tab: "accueil" | "services" | "about",
    introMode: boolean,
    customText: string = "INITIALISATION DE L'ESPACE..."
  ) => {
    if (tab === activeTab && showIntro === introMode && !isTransitioning) return;

    setLoadingText(customText);
    setIsTransitioning(true);

    setTimeout(() => {
      setActiveTab(tab);
      setShowIntro(introMode);

      const state = { tab, showIntro: introMode };
      const url = introMode ? "/" : `#${tab}`;
      window.history.pushState(state, "", url);

      setTimeout(() => {
        setIsTransitioning(false);
      }, 300);
    }, 450);
  };

  const navigateTo = (tab: "accueil" | "services" | "about", introMode: boolean) => {
    let text = "CHARGEMENT DE L'ESPACE...";
    if (tab === "accueil") text = "INITIALISATION : ACCUEIL HART...";
    if (tab === "services") text = "CHARGEMENT : SERVICES & CONCIERGERIE...";
    if (tab === "about") text = "CHARGEMENT : À PROPOS & CONTACTS...";
    if (introMode) text = "INITIALISATION DU SYSTÈME...";

    triggerTransitionWithText(tab, introMode, text);
  };

  // Ouvrir ou fermer l'espace détaillé d'un service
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

  // Pré-remplir et descendre vers le formulaire depuis l'espace détaillé
  const handleStartProjectWithService = (service: ServiceDetail) => {
    setServiceSubmitted(false);
    setServiceForm((prev) => ({ ...prev, projectType: service.formValue }));
    serviceFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Soumission du formulaire de service (Conciergerie)
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: serviceForm.name,
          email: serviceForm.email,
          message: `[Conciergerie Hart] Type de prestation : ${serviceForm.projectType}\n\nMessage :\n${serviceForm.message}`,
        }),
      });

      if (response.ok) {
        setServiceSubmitted(true);
      } else {
        alert("Erreur lors de l'envoi du message.");
      }
    } catch (error) {
      console.error(error);
      alert("Une erreur est survenue.");
    }
  };

  // Soumission du formulaire de contact direct
  const handleContactsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactForm.name,
          email: contactForm.email,
          message: `[Contact Direct - Sujet : ${contactForm.subject}]\n\nMessage :\n${contactForm.message}`,
        }),
      });

      if (response.ok) {
        setContactSubmitted(true);
      } else {
        alert("Erreur lors de l'envoi du message.");
      }
    } catch (error) {
      console.error(error);
      alert("Une erreur est survenue.");
    }
  };

  const activeServiceData = SERVICES_DATA.find((s) => s.id === selectedService) || null;

  // Logo Hart
  const HartLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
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

  // Écran de transition (Overlay) avec étoiles filantes
  const TransitionOverlay = () => (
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

  return (
    <main className="min-h-dvh bg-[#0b0b0b] text-zinc-100 font-sans selection:bg-pink-500 selection:text-white relative overflow-x-hidden">
      <TransitionOverlay />

      {/* Étoiles filantes en arrière-plan */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-25%] left-[8%] w-[1.5px] h-[80vh] bg-gradient-to-b from-transparent via-white/90 to-cyan-400/50 rotate-[25deg] animate-[ultraSmoothStar_7s_infinite]" />
        <div className="absolute top-[-25%] left-[32%] w-[1.5px] h-[70vh] bg-gradient-to-b from-transparent via-indigo-300/85 to-transparent rotate-[25deg] animate-[ultraSmoothStar_11s_infinite_2s]" />
        <div className="absolute top-[-25%] left-[58%] w-[2.5px] h-[90vh] bg-gradient-to-b from-transparent via-pink-400/90 to-blue-400/80 rotate-[25deg] animate-[ultraSmoothStar_5s_infinite_1.5s]" />
        <div className="absolute top-[-25%] left-[82%] w-[2px] h-[75vh] bg-gradient-to-b from-transparent via-purple-400/80 to-transparent rotate-[25deg] animate-[ultraSmoothStar_9s_infinite_3s]" />
      </div>

      {/* INTRO CINÉMATIQUE */}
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
              System Interface & Platform
            </span>

            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400 uppercase tracking-tight break-words">
              HART PROJECTS
            </h1>

            <p className="text-slate-400 text-xs sm:text-sm md:text-base tracking-wide max-w-md">
              Ingénierie, Développement Logiciel
            </p>

            <button
              onClick={() => navigateTo("accueil", false)}
              className="mt-4 sm:mt-6 px-6 sm:px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all duration-300 shadow-[0_10px_30px_rgba(79,70,229,0.5)] flex items-center gap-3 text-xs sm:text-sm group cursor-pointer"
            >
              Initialiser l'interface &rarr;
            </button>
          </div>
        </div>
      )}

      {/* NAVIGATION SUPÉRIEURE */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-[#0b0b0b]/90 border-b border-zinc-800/50 px-4 sm:px-8 py-3 sm:py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2.5 sm:gap-4">
          <button
            onClick={() => navigateTo("accueil", false)}
            className="flex items-center gap-2.5 sm:gap-3 group text-left cursor-pointer shrink-0"
          >
            <HartLogo className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <div>
              <span className="text-xs font-semibold tracking-tight text-white block">HART PROJECTS</span>
              <span className="text-[9px] text-zinc-500 block">NOYAU V1.0</span>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 sm:gap-x-8 text-[11px] sm:text-xs font-medium tracking-wide">
            <button
              onClick={() => navigateTo("accueil", true)}
              className="text-zinc-400 hover:text-white transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              &larr; Intro
            </button>
            <button
              onClick={() => navigateTo("accueil", false)}
              className={`transition cursor-pointer whitespace-nowrap ${
                activeTab === "accueil" ? "text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              Accueil
            </button>
            <button
              onClick={() => navigateTo("services", false)}
              className={`transition cursor-pointer whitespace-nowrap ${
                activeTab === "services" ? "text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              Services
            </button>
            <button
              onClick={() => navigateTo("about", false)}
              className={`transition cursor-pointer whitespace-nowrap ${
                activeTab === "about" ? "text-white font-bold" : "text-zinc-400 hover:text-white"
              }`}
            >
              À Propos & Contact
            </button>
          </div>
        </div>
      </nav>

      {/* CONTENU PRINCIPAL */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 relative z-10 min-h-[75vh]">
        {/* ONGLET ACCUEIL */}
        {activeTab === "accueil" && (
          <div className="space-y-8 sm:space-y-12 animate-fadeInScale">
            <div className="max-w-3xl space-y-4 sm:space-y-6">
              <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold text-indigo-300 border border-indigo-900/60 bg-indigo-950/60">
                Hart Projects v1.0
              </span>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
                Architecture Logicielle & Solutions Sur Mesure
              </h2>
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                Organisation dirigée par le Maître (Emmanuel Solomo) et orchestrée par Hart. Explorez nos modules
                techniques et formalisez vos besoins.
              </p>
              <button
                onClick={() => navigateTo("services", false)}
                className="inline-flex items-center justify-center px-6 sm:px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm transition shadow-lg shadow-indigo-600/20 cursor-pointer"
              >
                Accéder aux Services &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ONGLET SERVICES */}
        {activeTab === "services" && (
          <div className="space-y-8 sm:space-y-10 animate-fadeInScale">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Services et conciergerie Hart</h2>
              <p className="text-zinc-400 text-xs sm:text-sm">
                Cliquez sur un module ci-dessous pour explorer ses spécifications détaillées, ses livrables et sa
                méthodologie avant examen par le Maître.
              </p>
            </div>

            {/* Grille des 3 cartes interactives */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {SERVICES_DATA.map((service) => {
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
                          Module {service.code}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border ${
                            isSelected
                              ? "border-indigo-400/50 bg-indigo-500/20 text-indigo-200"
                              : "border-zinc-800 bg-zinc-900 text-zinc-400"
                          }`}
                        >
                          {isSelected ? "Ouvert" : "Module Actif"}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white">
                        {service.code}. {service.title}
                      </h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{service.shortDesc}</p>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                      <span>{isSelected ? "Fermer la fiche" : "Explorer ce module"}</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        {isSelected ? "↑" : "→"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* NOUVEL ESPACE DÉTAILLÉ DU SERVICE SÉLECTIONNÉ AVEC ILLUSTRATION */}
            {activeServiceData && (
              <div
                ref={serviceDetailRef}
                className="p-5 sm:p-8 rounded-2xl border border-indigo-500/40 bg-gradient-to-b from-[#13131d] to-[#0f0f12] shadow-[0_20px_60px_rgba(0,0,0,0.6)] space-y-6 sm:space-y-8 animate-fadeInScale"
              >
                {/* En-tête du dossier */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-zinc-800/80">
                  <div className="space-y-1.5">
                    <span className="inline-block text-[10px] font-mono uppercase tracking-[0.25em] text-indigo-400">
                      Spécifications Techniques — Module {activeServiceData.code}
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
                    Fermer ✕
                  </button>
                </div>

                {/* Section Présentation + Image d'illustration */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      Présentation Globale
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                      {activeServiceData.overview}
                    </p>
                  </div>

                  {/* Image illustrative high-tech */}
                  <div className="lg:col-span-5 relative group overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-1 shadow-[0_0_25px_rgba(99,102,241,0.15)]">
                    <img
                      src={ILLUSTRATIONS[activeServiceData.id]}
                      alt={activeServiceData.title}
                      className="w-full h-auto object-cover rounded-lg transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none rounded-lg" />
                  </div>
                </div>

                {/* Livrables + Cas d'usage */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 sm:p-5 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      Ce qui est inclus & Livrables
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
                      Cas d'application concrets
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

                {/* Étapes d'exécution */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Déroulement de la mission
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {activeServiceData.process.map((step, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-1.5"
                      >
                        <span className="text-[10px] font-mono text-indigo-400 font-bold">
                          ÉTAPE 0{i + 1}
                        </span>
                        <p className="text-xs text-zinc-300 leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technologies + Bouton d'action */}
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
                    Démarrer ce module avec Hart &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* Formulaire de Conciergerie Hart */}
            <div
              ref={serviceFormRef}
              className="p-5 sm:p-8 rounded-2xl border border-zinc-800 bg-[#111111]/80 backdrop-blur space-y-5 sm:space-y-6"
            >
              <h3 className="text-base sm:text-lg font-bold text-white">
                Soumettre un projet à la Conciergerie Hart
              </h3>
              <p className="text-xs text-zinc-400">
                Renseignez vos spécifications ci-dessous. Hart se chargera de structurer votre demande pour
                transmission.
              </p>

              {serviceSubmitted ? (
                <div className="p-4 rounded-xl bg-indigo-950/80 border border-indigo-700/50 text-indigo-200 text-sm animate-pulse">
                  ✓ Demande reçue et enregistrée par le noyau Hart. Transmission imminente au Maître.
                </div>
              ) : (
                <form onSubmit={handleServiceSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1">
                        Votre Nom / Entité
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.name}
                        onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                        placeholder="Ex: John Doe"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1">
                        E-mail de contact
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
                      Type de prestation
                    </label>
                    <select
                      value={serviceForm.projectType}
                      onChange={(e) => setServiceForm({ ...serviceForm, projectType: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Sur-Mesure Web">Sur-Mesure Web</option>
                      <option value="Script Python / C">Script Python / C</option>
                      <option value="Étude Globale">Étude Globale & Architecture</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">
                      Description de vos besoins
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={serviceForm.message}
                      onChange={(e) => setServiceForm({ ...serviceForm, message: e.target.value })}
                      placeholder="Détaillez votre vision technique..."
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 sm:p-4 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm transition shadow-lg shadow-indigo-600/20 cursor-pointer"
                  >
                    Transmettre à Hart &rarr;
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ONGLET ABOUT & CONTACT */}
        {activeTab === "about" && (
          <div className="max-w-4xl space-y-8 sm:space-y-12 animate-fadeInScale">
            <div className="space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">À propos de HART PROJECTS</h2>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Fondé et dirigé par <strong className="text-white">Emmanuel Solomo</strong> (le Maître), Hart
                Projects fusionne l'ingénierie logicielle avancée et l'assistance intelligente.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="p-5 sm:p-6 rounded-2xl border border-zinc-800 bg-[#111111]/80 backdrop-blur space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-white">Emmanuel Solomo (Le Maître)</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Architecte principal et visionnaire, Emmanuel conçoit la structure globale des projets,
                  supervise les choix technologiques de pointe.
                </p>
              </div>
              <div className="p-5 sm:p-6 rounded-2xl border border-zinc-800 bg-[#111111]/80 backdrop-blur space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-white">L'Intelligence Hart</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Système d'assistance et d'orchestration intégré. Hart gère l'interface interactive,
                  formalise les besoins des utilisateurs et fait le pont.
                </p>
              </div>
            </div>

            {/* Formulaire de Contact Direct */}
            <div className="p-5 sm:p-8 rounded-2xl border border-zinc-800 bg-[#111111]/80 backdrop-blur space-y-5 sm:space-y-6">
              <h3 className="text-base sm:text-lg font-bold text-white">
                Canaux de Contact & Messages Directs
              </h3>
              <p className="text-xs text-zinc-400">
                Pour toute collaboration ou prise de contact directe avec Emmanuel Solomo et l'équipe Hart :
              </p>

              {contactSubmitted ? (
                <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-700/50 text-emerald-200 text-sm animate-pulse">
                  ✓ Message transmis avec succès au cabinet du Maître.
                </div>
              ) : (
                <form onSubmit={handleContactsSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1">Votre Nom</label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="Nom complet"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1">Votre E-mail</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="votre@email.com"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Sujet</label>
                    <input
                      type="text"
                      required
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      placeholder="Objet du message"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Message</label>
                    <textarea
                      rows={4}
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Votre message..."
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 sm:p-4 text-base sm:text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs sm:text-sm transition tracking-wide cursor-pointer"
                  >
                    Envoyer au Maître &rarr;
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      <footer className="border-t border-zinc-900/80 py-6 sm:py-8 px-4 text-center text-xs text-zinc-600 relative z-10">
        © 2026 HART PROJECTS.
      </footer>

      {/* Intégration de la bulle de chat flottante */}
      <HartChat />

      <style jsx global>{`
        @keyframes fadeInScale {
          0% {
            opacity: 0;
            transform: scale(0.97) translateY(10px);
            filter: blur(4px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0px);
            filter: blur(0px);
          }
        }
        @keyframes ultraSmoothStar {
          0% {
            transform: translateY(-130vh) translateX(-70vw) rotate(25deg);
            opacity: 0;
          }
          15% {
            opacity: 0.9;
          }
          85% {
            opacity: 0.9;
          }
          100% {
            transform: translateY(150vh) translateX(60vw) rotate(25deg);
            opacity: 0;
          }
        }
      `}</style>
    </main>
  );
}