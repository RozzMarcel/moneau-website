// Supabase has been replaced with local API
// This file is kept for backward compatibility but uses mock client

const mockSupabaseClient = {
  from: () => ({
    select: () => Promise.resolve({ data: [], error: null }),
    insert: () => Promise.resolve({ data: null, error: null }),
    update: () => Promise.resolve({ data: null, error: null }),
    delete: () => Promise.resolve({ data: null, error: null }),
    upsert: () => Promise.resolve({ data: null, error: null }),
  }),
  auth: {
    getUser: () => Promise.resolve({ 
      data: { user: { id: 'default-user', email: 'user@example.com' } }, 
      error: null 
    }),
    getSession: () => Promise.resolve({ 
      data: { session: { access_token: 'mock-token' } }, 
      error: null 
    }),
    signInWithPassword: () => Promise.resolve({ 
      data: { user: { id: 'default-user', email: 'user@example.com' }, session: {} }, 
      error: null 
    }),
    signUp: () => Promise.resolve({ 
      data: { user: { id: 'default-user', email: 'user@example.com' } }, 
      error: null 
    }),
    signOut: () => Promise.resolve({ error: null }),
    admin: {
      listUsers: () => Promise.resolve({ 
        data: { users: [{ id: 'default-user', email: 'user@example.com' }] }, 
        error: null 
      })
    }
  },
  storage: {
    from: () => ({
      upload: () => Promise.resolve({ data: { path: 'mock-path' }, error: null }),
      getPublicUrl: () => ({ data: { publicUrl: 'mock-url' } }),
      remove: () => Promise.resolve({ data: null, error: null }),
    })
  }
};

export const supabase = mockSupabaseClient as any;

export const testConnection = async () => {
  console.log('Using local API instead of Supabase');
  return true;
};