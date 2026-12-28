'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface HartOpenDetail {
  serviceTitle?: string;
  initialPrompt?: string;
  autoSend?: boolean;
}

const CLIENT_ID_STORAGE_KEY = 'hart_client_id';

const QUICK_REPLIES = [
  {
    label: 'Sur-Mesure Web',
    prompt: 'Je souhaite discuter d’un projet Sur-Mesure Web (site ou application).',
  },
  {
    label: 'Script Python / C',
    prompt: 'J’ai besoin d’un script ou d’une automatisation en Python ou en C.',
  },
  {
    label: 'Étude / Devis',
    prompt: 'Je voudrais une étude de faisabilité ou un devis sur mesure.',
  },
  {
    label: 'Mission ponctuelle',
    prompt: 'J’ai une mission technique rapide (débogage, API, déploiement).',
  },
];

function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? `hart_${crypto.randomUUID()}`
        : `hart_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return `hart_${Date.now()}`;
  }
}

export default function HartChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [clientId, setClientId] = useState('');
  const [knownClientName, setKnownClientName] = useState<string | null>(null);
  const [leadSavedNotice, setLeadSavedNotice] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content:
        'Salutations. Je suis Hart, concierge et qualificateur de projets pour Hart Projects. Comment puis-je vous accompagner sur vos ambitions numériques ou techniques ?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const sendMessageRef = useRef<(text: string) => Promise<void>>(async () => {});

  // Gestion du glisser-déposer (desktop) pour déplacer la bulle ou la fenêtre
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const didDragRef = useRef(false);
  const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
  });

  useEffect(() => {
    setClientId(getOrCreateClientId());
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  const handleMouseDown = (e: React.MouseEvent) => {
    didDragRef.current = false;
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragRef.current.startX;
    const deltaY = e.clientY - dragRef.current.startY;
    if (Math.hypot(deltaX, deltaY) > 6) {
      didDragRef.current = true;
    }
    setPosition({
      x: dragRef.current.posX + deltaX,
      y: dragRef.current.posY + deltaY,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleOpenChat = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setPosition({ x: 0, y: 0 });
    setIsOpen(true);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const activeClientId = clientId || getOrCreateClientId();
    if (!clientId && activeClientId) setClientId(activeClientId);

    const newMessages: Message[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(newMessages);
    setLoading(true);
    setLeadSavedNotice(false);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          clientId: activeClientId,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        if (typeof data.clientId === 'string' && data.clientId) {
          setClientId(data.clientId);
          try {
            window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, data.clientId);
          } catch {
            // Ignorer les restrictions de stockage
          }
        }
        if (typeof data.knownClientName === 'string' && data.knownClientName) {
          setKnownClientName(data.knownClientName);
        }
        if (data.leadSaved) {
          setLeadSavedNotice(true);
        }
        setMessages([...newMessages, { role: 'model', content: data.reply }]);
      } else {
        setMessages([
          ...newMessages,
          {
            role: 'model',
            content:
              data.error ||
              'Une erreur est survenue lors de la communication. Veuillez réessayer.',
          },
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: 'model', content: 'Erreur réseau.' }]);
    } finally {
      setLoading(false);
    }
  };

  sendMessageRef.current = sendMessage;

  useEffect(() => {
    const onOpenHart = (event: Event) => {
      const customEvent = event as CustomEvent<HartOpenDetail>;
      const detail = customEvent.detail;

      setPosition({ x: 0, y: 0 });
      setIsOpen(true);

      const prompt =
        detail?.initialPrompt ||
        (detail?.serviceTitle
          ? `Je souhaite démarrer le module ${detail.serviceTitle} avec Hart.`
          : '');

      if (!prompt) return;

      if (detail?.autoSend) {
        void sendMessageRef.current(prompt);
      } else {
        setInput(prompt);
      }
    };

    window.addEventListener('hart:open', onOpenHart as EventListener);
    return () => window.removeEventListener('hart:open', onOpenHart as EventListener);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const currentInput = input;
    setInput('');
    await sendMessage(currentInput);
  };

  const hasUserSentMessage = messages.some((m) => m.role === 'user');

  return (
    <div
      className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 select-none max-w-[calc(100vw-1.5rem)]"
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {isOpen ? (
        <div className="w-[calc(100vw-1.5rem)] sm:w-[380px] md:w-[400px] h-[min(520px,calc(100dvh-5.5rem))] bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all">
          {/* En-tête */}
          <div
            onMouseDown={handleMouseDown}
            className="bg-neutral-950 px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-800 flex items-center justify-between cursor-move shrink-0"
          >
            <div className="flex items-center space-x-2 min-w-0">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shrink-0" />
              <div className="min-w-0">
                <span className="text-white font-medium text-xs sm:text-sm tracking-wide block truncate">
                  HART — Concierge
                </span>
                {knownClientName && (
                  <span className="text-[10px] text-emerald-400/90 block truncate">
                    Mémoire active : {knownClientName}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-neutral-300 hover:text-white text-xs px-2.5 py-1 rounded bg-neutral-900 border border-neutral-800 cursor-pointer shrink-0"
            >
              Réduire
            </button>
          </div>

          {/* Corps des messages */}
          <div className="flex-1 min-h-0 p-3.5 sm:p-4 overflow-y-auto space-y-3 text-sm bg-neutral-950/50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-xl leading-relaxed break-words whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-neutral-800 text-white rounded-br-none'
                      : 'bg-neutral-950 text-neutral-200 border border-neutral-800 rounded-bl-none'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {!hasUserSentMessage && !loading && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => sendMessage(item.prompt)}
                    className="text-[11px] px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-indigo-200 border border-neutral-800 hover:border-indigo-500/50 transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {leadSavedNotice && (
              <div className="text-[11px] text-emerald-300 bg-emerald-950/50 border border-emerald-800/60 rounded-lg px-3 py-1.5">
                ✓ Demande enregistrée dans la mémoire Hart et transmise.
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-neutral-950 text-neutral-400 px-3 py-2 rounded-xl border border-neutral-800 text-xs animate-pulse">
                  Hart analyse votre demande...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Barre de saisie */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 sm:p-3 bg-neutral-950 border-t border-neutral-800 flex gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Décrivez votre projet..."
              className="flex-1 min-w-0 bg-neutral-900 text-white px-3 sm:px-3.5 py-2 rounded-xl border border-neutral-800 focus:outline-none focus:border-neutral-600 text-base sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-white text-black px-3.5 sm:px-4 py-2 rounded-xl font-medium text-sm hover:bg-neutral-200 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
            >
              Envoyer
            </button>
          </form>
        </div>
      ) : (
        <div
          onMouseDown={handleMouseDown}
          onClick={handleOpenChat}
          className="group relative w-12 h-12 sm:w-14 sm:h-14 bg-neutral-900 border border-neutral-700 rounded-full shadow-2xl flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
          title="Ouvrir le concierge Hart"
        >
          <div className="absolute inset-1 border border-neutral-600 rounded-full flex items-center justify-center bg-neutral-950">
            <span className="text-white font-bold tracking-tighter text-sm sm:text-base">H</span>
          </div>
          <span className="absolute top-0 right-0 w-3 h-3 sm:w-3.5 sm:h-3.5 bg-emerald-500 border-2 border-neutral-950 rounded-full animate-pulse" />
        </div>
      )}
    </div>
  );
}