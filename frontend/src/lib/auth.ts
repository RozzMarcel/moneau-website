import { supabase } from './supabase';

export const canAccessAdmin = async (userId: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('user_roles')
      .select('roles(name)')
      .eq('user_id', userId);

    if (error) throw error;

    return data?.some(role => role.roles.name === 'administrator') || false;
  } catch (err) {
    console.error('Error checking admin access:', err);
    return false;
  }
};