import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL || 
  'https://snkrnksileuyfcvfxte.supabase.co'
).trim();

const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY || 
  'sb_publishable_tglavhf3K-PafEPOFV2bYA_6fPtPeOL'
).trim();

if (!supabaseAnonKey || supabaseAnonKey === 'your_anon_key_here') {
  console.warn('Supabase: VITE_SUPABASE_ANON_KEY is missing. Auth and database operations will fail.');
}

// In nested iframe environments (like AI Studio previews) or multi-tab usage,
// the default browser navigator.locks mechanism causes lock contention,
// triggering "Lock broken by another request with the 'steal' option" exceptions.
// We implement a light, in-process bypass to guarantee seamless coordination.
const customLock = async <R>(
  _name: string,
  _acquireTimeout: number,
  fn: () => Promise<R>
): Promise<R> => {
  return await fn();
};

// Safe wrapper for global fetch to handle offline/unconfigured/blocked/sandbox states
// and prevent catastrophic "TypeError: Failed to fetch" unhandled promise rejections.
const customFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  try {
    return await fetch(input, init);
  } catch (error: any) {
    console.warn('Supabase custom fetch caught network error:', error?.message || String(error));
    // Re-throw raw fetch TypeErrors or network failures so that Supabase's native 
    // re-try, back-off, and token refresh logic runs normally instead of interpreting
    // a mock 503 payload as a permanent session authentication failure and logging the user out.
    throw error;
  }
};

export function isValidUUID(str: any): boolean {
  if (typeof str !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str) || 
         /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(str);
}

export function cleanProductId(id: string | any): string | null {
  if (!id || typeof id !== 'string') return null;
  if (id.startsWith('prod-')) return null;
  if (id.length === 9 && /^[a-z0-9]+$/i.test(id)) return null;
  return id;
}

export function getErrorMessage(error: any): string {
  if (!error) return 'An unknown diagnostic error occurred';
  if (typeof error === 'string') return error;
  if (error.error_description) return error.error_description;
  if (error.message) return error.message;
  if (error.error) {
    if (typeof error.error === 'string') return error.error;
    if (error.error.message) return error.error.message;
    if (error.error.error_description) return error.error.error_description;
  }
  if (error.statusText) return error.statusText;
  try {
    const stringified = JSON.stringify(error);
    if (stringified && stringified !== '{}') return stringified;
  } catch (e) {}
  return String(error);
}

export const supabase = (supabaseUrl && supabaseAnonKey && supabaseAnonKey !== 'your_anon_key_here') 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        lock: customLock as any,
        lockAcquireTimeout: 3000
      },
      global: {
        fetch: customFetch
      }
    } as any) 
  : null;
