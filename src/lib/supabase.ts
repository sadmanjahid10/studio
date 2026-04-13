
import { createClient } from '@supabase/supabase-js';

// Environment variables with strict cleaning and validation
// Using the explicitly provided credentials for stability
const supabaseUrl = 'https://sseyqobhxvahhvaepenx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzZXlxb2JoeHZhaGh2YWVwZW54Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTU1MDc0MiwiZXhwIjoyMDkxMTI2NzQyfQ.mkEJ8K3tZKCPn6w-ECL8HfH959pAP2Lr15rXOPPRdoY';

// Enhanced validation to prevent "Failed to fetch" on empty URLs
const isValidConfig = supabaseUrl.startsWith('https://') && supabaseAnonKey.length > 20;

if (!isValidConfig && typeof window !== 'undefined') {
  console.warn("SUPABASE CONFIGURATION WARNING: Missing or invalid Supabase URL or Key. Image uploads will fail.");
}

export const supabase = createClient(
  isValidConfig ? supabaseUrl : 'https://placeholder-url.supabase.co', 
  isValidConfig ? supabaseAnonKey : 'placeholder-key',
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
  return isValidConfig;
};
