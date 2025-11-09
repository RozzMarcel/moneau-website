import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,       // set in your .env
  import.meta.env.VITE_SUPABASE_ANON_KEY!,  // set in your .env
  {
  auth: {
    persistSession: false,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storage: window.sessionStorage
  }
});

export const testConnection = async () => {
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
    console.warn('Supabase not configured');
    return false;
  }

  try {
    const { data, error } = await supabase.from('projects').select('id').limit(1);
    
    if (error) {
      console.warn('Supabase connection test failed:', error.message);
      return false;
    }
    
    return true;
  } catch (err) {
    console.warn('Supabase connection error:', err);
    return false;
  }
};