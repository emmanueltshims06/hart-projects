'use client';

import { useState, useRef } from 'react';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function HartChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content:
        "Salutations. Je suis Hart, concierge et qualificateur de projets pour Hart Projects. Comment puis-je vous accompagner sur vos ambitions numériques ou techniques ?",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Gestion du glisser-déposer (desktop) pour déplacer ou fermer la bulle
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
  });

  const handleMouseDown = (e: React.MouseEvent) => {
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
    setPosition({
      x: dragRef.current.posX + deltaX,
      y: dragRef.current.posY + deltaY,
    });

    if (deltaY > 150) {
      setIsDismissed(true);
      setIsDragging(false);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleOpenChat = () => {
    setPosition({ x: 0, y: 0 });
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessages([...newMessages, { role: 'model', content: data.reply }]);
      } else {
        setMessages([
          ...newMessages,
          {
            role: 'model',
            content:
              data.error ||
              "Une erreur est survenue lors de la communication. Veuillez réessayer.",
          },
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: 'model', content: "Erreur réseau." }]);
    } finally {
      setLoading(false);
    }
  };

  if (isDismissed) return null;

  return (
    <div
      className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 select-none max-w-[calc(100vw-1.5rem)]"
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Fenêtre de chat ouverte (Pop-up responsive portrait & paysage) */}
      {isOpen ? (
        <div className="w-[calc(100vw-1.5rem)] sm:w-[380px] md:w-[400px] h-[min(500px,calc(100dvh-5.5rem))] bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all">
          {/* En-tête de la fenêtre */}
          <div
            onMouseDown={handleMouseDown}
            className="bg-neutral-950 px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-800 flex items-center justify-between cursor-move shrink-0"
          >
            <div className="flex items-center space-x-2 min-w-0">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shrink-0" />
              <span className="text-white font-medium text-xs sm:text-sm tracking-wide truncate">
                HART — Concierge
              </span>
            </div>
            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-neutral-300 hover:text-white text-xs px-2.5 py-1 rounded bg-neutral-900 border border-neutral-800"
              >
                Réduire
              </button>
              <button
                type="button"
                onClick={() => setIsDismissed(true)}
                className="text-neutral-400 hover:text-red-400 text-xs px-2 py-1"
                title="Fermer la bulle"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Corps des messages */}
          <div className="flex-1 min-h-0 p-3.5 sm:p-4 overflow-y-auto space-y-3 text-sm bg-neutral-950/50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-xl leading-relaxed break-words ${
                    m.role === 'user'
                      ? 'bg-neutral-800 text-white rounded-br-none'
                      : 'bg-neutral-950 text-neutral-200 border border-neutral-800 rounded-bl-none'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-neutral-950 text-neutral-400 px-3 py-2 rounded-xl border border-neutral-800 text-xs animate-pulse">
                  Hart analyse votre demande...
                </div>
              </div>
            )}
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
              className="bg-white text-black px-3.5 sm:px-4 py-2 rounded-xl font-medium text-sm hover:bg-neutral-200 transition-colors disabled:opacity-50 shrink-0"
            >
              Envoyer
            </button>
          </form>
        </div>
      ) : (
        /* Bouton Flottant (Bulle fermée en forme de logo Hart Projects) */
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