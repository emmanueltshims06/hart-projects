import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export interface Lead {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone?: string;
  service?: string;
  budget?: string;
  message: string;
  aiSummary: string;
  aiDraftReply: string;
  status: 'nouveau' | 'traite' | 'archive';
}

const LEADS_KEY = 'hart:leads';

export async function saveLead(lead: Lead): Promise<void> {
  await redis.lpush(LEADS_KEY, JSON.stringify(lead));
}

export async function getLeads(limit = 50): Promise<Lead[]> {
  const raw = await redis.lrange<string>(LEADS_KEY, 0, limit - 1);
  return raw
    .map((item) => {
      try {
        return typeof item === 'string' ? (JSON.parse(item) as Lead) : (item as Lead);
      } catch {
        return null;
      }
    })
    .filter((item): item is Lead => item !== null);
}

export async function updateLeadStatus(
  id: string,
  status: Lead['status']
): Promise<boolean> {
  const leads = await getLeads(100);
  const index = leads.findIndex((l) => l.id === id);
  if (index === -1) return false;

  leads[index].status = status;
  await redis.lset(LEADS_KEY, index, JSON.stringify(leads[index]));
  return true;
}