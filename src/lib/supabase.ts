
import { createClient } from '@supabase/supabase-js';

// Environment variables with strict cleaning and validation
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

// Enhanced validation to prevent "Failed to fetch" on empty URLs
const isValidConfig = supabaseUrl.startsWith('https://') && supabaseAnonKey.length > 0;

if (!isValidConfig && typeof window !== 'undefined') {
  console.warn("SUPABASE CONFIGURATION WARNING: Missing or invalid NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Image uploads will fail.");
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co', 
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  }
);

/**
 * Utility to check if Supabase is properly configured
 */
export const isSupabaseConfigured = () => {
  return supabaseUrl.startsWith('https://') && supabaseAnonKey.length > 10;
};
