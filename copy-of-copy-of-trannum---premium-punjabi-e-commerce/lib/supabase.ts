
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.1';

/**
 * Supabase Connection Configuration
 * Project: tarannu1 (guvdorycxbwkwgpwkawi)
 */

const getEnv = (key: string): string => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return (process.env[key] as string).trim();
  }
  return '';
};

// Priority: Environment variables, then provided constants for the tarannu1 project
const rawUrl = getEnv('SUPABASE_URL') || 'https://guvdorycxbwkwgpwkawi.supabase.co';
const rawKey = getEnv('SUPABASE_ANON_KEY') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd1dmRvcnljeGJ3a3dncHdrYXdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyOTk0NjksImV4cCI6MjA4NTg3NTQ2OX0.S0tuJ_B3y9DPslTabaDE5pF2sYHgSszEQ2G2Ay8VQj8';

// Sanitize strings to prevent "Failed to fetch" caused by whitespace in headers
const supabaseUrl = rawUrl.trim();
const supabaseKey = rawKey.trim();

// Functional mock client to prevent "supabaseUrl is required" crash and chaining errors during transitions.
const createMockClient = () => {
  const createBuilder = (isSingle = false) => {
    const builder: any = {
      select: () => builder,
      insert: () => Promise.resolve({ data: null, error: null }),
      update: () => builder,
      delete: () => builder,
      eq: () => builder,
      neq: () => builder,
      gt: () => builder,
      lt: () => builder,
      gte: () => builder,
      lte: () => builder,
      like: () => builder,
      ilike: () => builder,
      is: () => builder,
      in: () => builder,
      contains: () => builder,
      containedBy: () => builder,
      order: () => builder,
      limit: () => builder,
      range: () => builder,
      single: () => createBuilder(true),
      maybeSingle: () => createBuilder(true),
      then: (onfulfilled: any) => {
        const result = isSingle 
          ? { data: null, error: null } 
          : { data: [], error: null, count: 0 };
        return Promise.resolve(result).then(onfulfilled);
      }
    };
    return builder;
  };

  return {
    from: () => createBuilder(),
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: { message: "Supabase not connected." } }),
      signOut: () => Promise.resolve({ error: null }),
    },
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: { message: "Storage unavailable" } }),
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
      })
    },
    channel: () => ({
      on: () => ({
        subscribe: () => ({ unsubscribe: () => {} })
      }),
      subscribe: () => ({ unsubscribe: () => {} })
    })
  } as any;
};

// Initialize the real Supabase client if URL looks valid, otherwise fallback to mock
export const supabase = (supabaseUrl && supabaseUrl.startsWith('http') && supabaseKey.length > 20)
  ? createClient(supabaseUrl, supabaseKey)
  : createMockClient();

/**
 * Real-time subscription helper for chat messages.
 */
export const subscribeToChat = (sessionId: string, callback: (payload: any) => void) => {
  try {
    return supabase
      .channel(`chat:${sessionId}`)
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'chat_messages', 
          filter: `session_id=eq.${sessionId}` 
        },
        callback
      )
      .subscribe();
  } catch (e) {
    console.warn("Realtime subscription failed:", e);
    return { unsubscribe: () => {} };
  }
};
