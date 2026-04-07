
import { createClient } from '@supabase/supabase-js';

// Environment variables with strict cleaning
// We use process.env directly to ensure NextJS picks them up correctly
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

if (!supabaseUrl || !supabaseAnonKey) {
  if (typeof window !== 'undefined') {
    console.error("CRITICAL: Supabase credentials are missing in the browser environment!");
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false // Useful for admin-only upload tasks to avoid session conflicts
  }
});
