import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const BUCKET = process.env.SUPABASE_BUCKET || 'photos';

export const supabase =
  url && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null;

export function assertSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase belum dikonfigurasi. Set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY di .env'
    );
  }
  return supabase;
}
