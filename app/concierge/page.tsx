'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Lead } from '@/lib/redis';

const PIN_STORAGE_KEY = 'hart_concierge_pin';

export default function ConciergePage() {
  const [pin, setPin] = useState('');
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<'tous' | 'nouveau' | 'traite' | 'archive'>('nouveau');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchLeads = useCallback(async (activePin: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/concierge', {
        headers: { 'x-concierge-pin': activePin },
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem(PIN_STORAGE_KEY);
          setSavedPin(null);
        }
        setError(data.error || 'Accès refusé.');
        return;
      }
      localStorage.setItem(PIN_STORAGE_KEY, activePin);
      setSavedPin(activePin);
      setLeads(data.leads || []);
    } catch {
      setError('Erreur réseau. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(PIN_STORAGE_KEY);
    if (!stored) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      void fetchLeads(stored);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [fetchLeads]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;
    fetchLeads(pin.trim());
  };

  const handleLogout = () => {
    localStorage.removeItem(PIN_STORAGE_KEY);
    setSavedPin(null);
    setPin('');
    setLeads([]);
  };

  const handleStatusChange = async (id: string, status: Lead['status']) => {
    if (!savedPin) return;
    setUpdatingId(id);
    try {
      const res = await fetch('/api/concierge', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-concierge-pin': savedPin,
        },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((lead) => (lead.id === id ? { ...lead, status } : lead))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyReply = async (lead: Lead) => {
    try {
      await navigator.clipboard.writeText(lead.aiDraftReply);
      setCopiedId(lead.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError('Impossible de copier le texte.');
    }
  };

  const formatWhatsAppUrl = (lead: Lead) => {
    const digits = (lead.phone || '').replace(/\D/g, '');
    const text = encodeURIComponent(lead.aiDraftReply);
    return digits ? `https://wa.me/${digits}?text=${text}` : null;
  };

  const formatMailtoUrl = (lead: Lead) => {
    const subject = encodeURIComponent(`Hart Projects — Votre demande`);
    const body = encodeURIComponent(lead.aiDraftReply);
    return `mailto:${lead.email}?subject=${subject}&body=${body}`;
  };

  const filteredLeads = leads.filter((lead) =>
    filter === 'tous' ? true : lead.status === filter
  );

  const counts = {
    nouveau: leads.filter((l) => l.status === 'nouveau').length,
    traite: leads.filter((l) => l.status === 'traite').length,
    archive: leads.filter((l) => l.status === 'archive').length,
    tous: leads.length,
  };

  if (!savedPin) {
    return (
      <main className="min-h-dvh bg-neutral-950 text-white flex items-center justify-center p-5">
        <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-neutral-700 flex items-center justify-center font-bold text-lg">
              H
            </div>
            <div>
              <h1 className="font-semibold text-base tracking-tight">Hart Concierge</h1>
              <p className="text-xs text-neutral-400">Espace privé — Emmanuel</p>
            </div>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">
                Code PIN d&apos;accès
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                autoFocus
                className="w-full bg-neutral-950 border border-neutral-800 focus:border-neutral-600 rounded-xl px-4 py-3 text-center text-xl tracking-[0.4em] outline-none"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 text-center bg-red-950/40 border border-red-900/50 rounded-lg py-2 px-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !pin.trim()}
              className="w-full bg-white text-black font-medium text-sm py-3 rounded-xl hover:bg-neutral-200 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Vérification...' : 'Déverrouiller'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-neutral-950 text-white pb-12">
      {/* En-tête fixe */}
      <header className="sticky top-0 z-20 bg-neutral-950/90 backdrop-blur border-b border-neutral-800 px-4 py-3.5">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-700 flex items-center justify-center font-bold text-sm">
              H
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight">Hart Concierge</h1>
              <p className="text-[11px] text-emerald-400">
                {counts.nouveau} nouveau{counts.nouveau > 1 ? 'x' : ''} message{counts.nouveau > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchLeads(savedPin)}
              disabled={loading}
              className="text-xs bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              {loading ? '...' : 'Actualiser'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs text-neutral-400 hover:text-white px-2.5 py-1.5 rounded-lg cursor-pointer"
            >
              Verrouiller
            </button>
          </div>
        </div>

        {/* Onglets de filtre */}
        <div className="max-w-2xl mx-auto flex gap-1.5 mt-3 overflow-x-auto">
          {(
            [
              { key: 'nouveau', label: `Nouveaux (${counts.nouveau})` },
              { key: 'traite', label: `Traités (${counts.traite})` },
              { key: 'archive', label: `Archivés (${counts.archive})` },
              { key: 'tous', label: `Tous (${counts.tous})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                filter === tab.key
                  ? 'bg-white text-black font-medium'
                  : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Liste des leads */}
      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {error && (
          <div className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-xl p-3">
            {error}
          </div>
        )}

        {!loading && filteredLeads.length === 0 && (
          <div className="text-center py-16 bg-neutral-900/40 border border-neutral-800/80 rounded-2xl">
            <p className="text-sm text-neutral-400">Aucun message dans cette catégorie.</p>
          </div>
        )}

        {filteredLeads.map((lead) => {
          const waUrl = formatWhatsAppUrl(lead);
          const mailUrl = formatMailtoUrl(lead);

          return (
            <article
              key={lead.id}
              className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3.5 shadow-lg"
            >
              {/* Haut de carte */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-base text-white">{lead.name}</h2>
                  <p className="text-xs text-neutral-400">
                    {lead.email}
                    {lead.phone ? ` • ${lead.phone}` : ''}
                  </p>
                </div>
                <span className="text-[11px] text-neutral-500 shrink-0">
                  {new Date(lead.createdAt).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              {/* Badges Service / Budget */}
              {(lead.service || lead.budget) && (
                <div className="flex flex-wrap gap-1.5">
                  {lead.service && (
                    <span className="text-[11px] bg-neutral-950 border border-neutral-800 text-neutral-300 px-2.5 py-0.5 rounded-md">
                      {lead.service}
                    </span>
                  )}
                  {lead.budget && (
                    <span className="text-[11px] bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 px-2.5 py-0.5 rounded-md">
                      Budget : {lead.budget}
                    </span>
                  )}
                </div>
              )}

              {/* Résumé IA */}
              <div className="bg-neutral-950 border border-neutral-800/90 rounded-xl p-3">
                <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-medium mb-1">
                  Résumé IA
                </p>
                <p className="text-xs text-neutral-200 leading-relaxed">{lead.aiSummary}</p>
              </div>

              {/* Message original */}
              <div>
                <p className="text-[11px] uppercase tracking-wider text-neutral-500 font-medium mb-1">
                  Message du client
                </p>
                <p className="text-sm text-neutral-300 whitespace-pre-wrap leading-relaxed">
                  {lead.message}
                </p>
              </div>

              {/* Brouillon IA */}
              <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">
                    Brouillon de réponse
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyReply(lead)}
                    className="text-xs text-white bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedId === lead.id ? 'Copié ✓' : 'Copier'}
                  </button>
                </div>
                <p className="text-xs text-neutral-300 whitespace-pre-wrap leading-relaxed">
                  {lead.aiDraftReply}
                </p>
              </div>

              {/* Boutons d'action rapide */}
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={mailUrl}
                  className="flex-1 min-w-[110px] text-center text-xs font-medium bg-white text-black py-2.5 px-3 rounded-xl hover:bg-neutral-200 transition-colors"
                >
                  Répondre Email
                </a>

                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[110px] text-center text-xs font-medium bg-emerald-600 text-white py-2.5 px-3 rounded-xl hover:bg-emerald-500 transition-colors"
                  >
                    WhatsApp
                  </a>
                )}

                {lead.phone && (
                  <a
                    href={`tel:${lead.phone}`}
                    className="text-center text-xs font-medium bg-neutral-800 text-white py-2.5 px-3 rounded-xl hover:bg-neutral-700 transition-colors"
                  >
                    Appeler
                  </a>
                )}
              </div>

              {/* Gestion du statut */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-800/80">
                {lead.status !== 'traite' && (
                  <button
                    type="button"
                    disabled={updatingId === lead.id}
                    onClick={() => handleStatusChange(lead.id, 'traite')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-900/50 cursor-pointer"
                  >
                    Marquer traité
                  </button>
                )}
                {lead.status !== 'archive' && (
                  <button
                    type="button"
                    disabled={updatingId === lead.id}
                    onClick={() => handleStatusChange(lead.id, 'archive')}
                    className="text-xs text-neutral-400 hover:text-white px-2.5 py-1 rounded-lg bg-neutral-800/60 cursor-pointer"
                  >
                    Archiver
                  </button>
                )}
                {lead.status !== 'nouveau' && (
                  <button
                    type="button"
                    disabled={updatingId === lead.id}
                    onClick={() => handleStatusChange(lead.id, 'nouveau')}
                    className="text-xs text-neutral-400 hover:text-white px-2.5 py-1 rounded-lg bg-neutral-800/60 cursor-pointer"
                  >
                    Remettre en nouveau
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}