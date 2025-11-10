// Supabase has been replaced with local API
// This file is kept for backward compatibility but uses mock client

const createMockQuery = () => ({
  select: function() { return this; },
  insert: function() { return this; },
  update: function() { return this; },
  delete: function() { return this; },
  upsert: function() { return this; },
  eq: function() { return this; },
  neq: function() { return this; },
  gt: function() { return this; },
  gte: function() { return this; },
  lt: function() { return this; },
  lte: function() { return this; },
  like: function() { return this; },
  ilike: function() { return this; },
  is: function() { return this; },
  in: function() { return this; },
  contains: function() { return this; },
  containedBy: function() { return this; },
  range: function() { return this; },
  order: function() { return this; },
  limit: function() { return this; },
  single: function() { return Promise.resolve({ data: null, error: null }); },
  then: function(resolve: any) { 
    resolve({ data: [], error: null });
    return Promise.resolve({ data: [], error: null });
  },
});

const mockSupabaseClient = {
  from: () => createMockQuery(),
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