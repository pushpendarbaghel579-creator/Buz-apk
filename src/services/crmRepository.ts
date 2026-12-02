import { createInitialCrmState } from '../data/seedData';
import type { CrmState } from '../types/crm';

const STORAGE_KEY = 'samparkwa_crm_state_v1';

/**
 * Supabase-ready repository layer.
 * Currently backed by localStorage; swap methods to Supabase client queries without changing UI components.
 */
export const crmRepository = {
  loadState(): CrmState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createInitialCrmState();
        this.saveState(initial);
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<CrmState>;
      const fallback = createInitialCrmState();
      return {
        leads: Array.isArray(parsed.leads) ? parsed.leads : fallback.leads,
        appointments: Array.isArray(parsed.appointments) ? parsed.appointments : fallback.appointments,
        fees: Array.isArray(parsed.fees) ? parsed.fees : fallback.fees,
        settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
        messagesSent: typeof parsed.messagesSent === 'number' ? parsed.messagesSent : fallback.messagesSent,
      };
    } catch {
      return createInitialCrmState();
    }
  },

  saveState(state: CrmState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  },

  resetDemoState(): CrmState {
    const fresh = createInitialCrmState();
    this.saveState(fresh);
    return fresh;
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.startsWith('91') && digits.length === 12) {
    return digits;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanNumber = normalizeIndianPhone(phone);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function formatReadableDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}
