
import { createClient } from '@supabase/supabase-js';

// Environment variables with fallbacks and basic validation
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase configuration missing! Check your .env file.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
