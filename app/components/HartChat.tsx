'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { detectBrowserLang, HART_UI, type Lang } from '@/lib/i18n';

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
const DRAG_THRESHOLD_PX = 6;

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
  const [lang, setLang] = useState<Lang>('fr');
  const [isOpen, setIsOpen] = useState(false);
  const [clientId, setClientId] = useState('');
  const [knownClientName, setKnownClientName] = useState<string | null>(null);
  const [leadSavedNotice, setLeadSavedNotice] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: HART_UI.fr.welcome,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const clientIdRef = useRef('');
  const sendMessageRef = useRef<(text: string) => Promise<void>>(async () => {});

  // Glisser-déposer unifié (desktop + mobile via Pointer Events)
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const didDragRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    posX: number;
    posY: number;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
  });

  const ui = HART_UI[lang];

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const detected = detectBrowserLang();
      setLang(detected);
      setMessages((prev) => {
        const hasUserMsg = prev.some((m) => m.role === 'user');
        if (hasUserMsg || prev.length === 0) return prev;
        return [{ role: 'model', content: HART_UI[detected].welcome }];
      });

      const createdId = getOrCreateClientId();
      clientIdRef.current = createdId;
      setClientId(createdId);
    }, 0);

    const onLangChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ lang?: Lang }>;
      const nextLang = customEvent.detail?.lang;
      if (nextLang !== 'fr' && nextLang !== 'en' && nextLang !== 'es') return;

      setLang(nextLang);
      setMessages((prev) => {
        const hasUserMsg = prev.some((m) => m.role === 'user');
        if (hasUserMsg || prev.length === 0) return prev;
        return [{ role: 'model', content: HART_UI[nextLang].welcome }];
      });
    };

    window.addEventListener('hart:lang', onLangChange as EventListener);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('hart:lang', onLangChange as EventListener);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button') && e.currentTarget.tagName !== 'BUTTON') return;
    didDragRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignorer si non supporté
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isDragging || dragRef.current.pointerId !== e.pointerId) return;
    const deltaX = e.clientX - dragRef.current.startX;
    const deltaY = e.clientY - dragRef.current.startY;
    if (Math.hypot(deltaX, deltaY) > DRAG_THRESHOLD_PX) {
      didDragRef.current = true;
    }
    setPosition({
      x: dragRef.current.posX + deltaX,
      y: dragRef.current.posY + deltaY,
    });
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (dragRef.current.pointerId !== e.pointerId) return;
    setIsDragging(false);
    dragRef.current.pointerId = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignorer
    }
  };

  const handleOpenChat = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setPosition({ x: 0, y: 0 });
    setIsOpen(true);
  };

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const activeClientId = clientIdRef.current || clientId || getOrCreateClientId();
      if (activeClientId) {
        clientIdRef.current = activeClientId;
        if (!clientId) setClientId(activeClientId);
      }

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
            lang,
          }),
        });

        const data = await res.json();
        if (res.ok) {
          if (typeof data.clientId === 'string' && data.clientId) {
            clientIdRef.current = data.clientId;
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
          const fallbackError =
            lang === 'en'
              ? 'An error occurred during communication. Please try again.'
              : lang === 'es'
              ? 'Ocurrió un error durante la comunicación. Inténtalo de nuevo.'
              : 'Une erreur est survenue lors de la communication. Veuillez réessayer.';
          setMessages([
            ...newMessages,
            {
              role: 'model',
              content: data.error || fallbackError,
            },
          ]);
        }
      } catch (err) {
        console.error(err);
        const netError =
          lang === 'en' ? 'Network error.' : lang === 'es' ? 'Error de red.' : 'Erreur réseau.';
        setMessages([...newMessages, { role: 'model', content: netError }]);
      } finally {
        setLoading(false);
      }
    },
    [clientId, lang, loading, messages]
  );

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  useEffect(() => {
    const onOpenHart = (event: Event) => {
      const customEvent = event as CustomEvent<HartOpenDetail>;
      const detail = customEvent.detail;

      setPosition({ x: 0, y: 0 });
      setIsOpen(true);

      const prompt =
        detail?.initialPrompt ||
        (detail?.serviceTitle
          ? lang === 'en'
            ? `I would like to start module ${detail.serviceTitle} with Hart.`
            : lang === 'es'
            ? `Quiero iniciar el módulo ${detail.serviceTitle} con Hart.`
            : `Je souhaite démarrer le module ${detail.serviceTitle} avec Hart.`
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
  }, [lang]);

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
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 sm:bottom-6 sm:right-6 z-50 select-none max-w-[calc(100vw-1.5rem)]"
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
    >
      {isOpen ? (
        <div className="w-[calc(100vw-1.5rem)] sm:w-[380px] md:w-[400px] h-[min(520px,calc(100dvh-4.5rem))] bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all">
          {/* En-tête */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            className="bg-neutral-950 px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-800 flex items-center justify-between cursor-move touch-none shrink-0"
          >
            <div className="flex items-center space-x-2 min-w-0">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shrink-0" />
              <div className="min-w-0">
                <span className="text-white font-medium text-xs sm:text-sm tracking-wide block truncate">
                  HART — Concierge
                </span>
                {knownClientName && (
                  <span className="text-[10px] text-emerald-400/90 block truncate">
                    {ui.memoryActive} : {knownClientName}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                setPosition({ x: 0, y: 0 });
                setIsOpen(false);
              }}
              className="text-neutral-300 hover:text-white text-xs px-2.5 py-1.5 rounded bg-neutral-900 border border-neutral-800 cursor-pointer shrink-0"
            >
              {ui.reduce}
            </button>
          </div>

          {/* Corps des messages */}
          <div className="flex-1 min-h-0 p-3.5 sm:p-4 overflow-y-auto overscroll-contain space-y-3 text-sm bg-neutral-950/50">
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
                {ui.quickReplies.map((item) => (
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
                {ui.leadSaved}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-neutral-950 text-neutral-400 px-3 py-2 rounded-xl border border-neutral-800 text-xs animate-pulse">
                  {ui.loading}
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
              placeholder={ui.placeholder}
              className="flex-1 min-w-0 bg-neutral-900 text-white px-3 sm:px-3.5 py-2 rounded-xl border border-neutral-800 focus:outline-none focus:border-neutral-600 text-base sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-white text-black px-3.5 sm:px-4 py-2 rounded-xl font-medium text-sm hover:bg-neutral-200 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {ui.send}
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={finishPointerDrag}
          onClick={handleOpenChat}
          className="group relative w-13 h-13 sm:w-14 sm:h-14 bg-neutral-900 border border-neutral-700 rounded-full shadow-2xl flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-transform touch-none"
          title={ui.title}
          aria-label={ui.title}
        >
          <span className="absolute inset-1 border border-neutral-600 rounded-full flex items-center justify-center bg-neutral-950">
            <span className="text-white font-bold tracking-tighter text-sm sm:text-base">H</span>
          </span>
          <span className="absolute top-0 right-0 w-3 h-3 sm:w-3.5 sm:h-3.5 bg-emerald-500 border-2 border-neutral-950 rounded-full animate-pulse" />
        </button>
      )}
    </div>
  );
}