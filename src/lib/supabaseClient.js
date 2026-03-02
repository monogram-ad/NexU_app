import { createClient } from '@supabase/supabase-js';

const FALLBACK_SUPABASE_URL = 'https://lawgsngqaeijgjlvetbc.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxhd2dzbmdxYWVpamdqbHZldGJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI0NzUzNDgsImV4cCI6MjA4ODA1MTM0OH0.AicDdpfJa-R4xjdB3uVN2fssPL_ArdSBvcghfLO4rX4';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY;

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  console.warn(
    '[supabase] Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY; using fallback project config.'
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

