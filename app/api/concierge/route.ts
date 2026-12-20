import { NextResponse } from 'next/server';
import { getLeads, updateLeadStatus, type Lead } from '@/lib/redis';

function isAuthorized(req: Request): boolean {
  const expectedPin = process.env.CONCIERGE_PIN;
  if (!expectedPin) return false;
  const providedPin = req.headers.get('x-concierge-pin') || '';
  return providedPin === expectedPin;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Code PIN invalide.' }, { status: 401 });
  }

  try {
    const leads = await getLeads(50);
    return NextResponse.json({ leads });
  } catch (error) {
    console.error('Erreur GET /api/concierge:', error);
    return NextResponse.json(
      { error: 'Impossible de charger les messages.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Code PIN invalide.' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    const status = body?.status as Lead['status'];

    if (!id || !['nouveau', 'traite', 'archive'].includes(status)) {
      return NextResponse.json(
        { error: 'Paramètres invalides.' },
        { status: 400 }
      );
    }

    const updated = await updateLeadStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { error: 'Message introuvable.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur PATCH /api/concierge:', error);
    return NextResponse.json(
      { error: 'Impossible de mettre à jour le statut.' },
      { status: 500 }
    );
  }
}