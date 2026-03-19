// src/lib/auth.ts
import { supabase } from './supabaseClient';

export async function signInGuest(): Promise<string | null> {
  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) {
    console.error('Guest sign-in error:', error.message);
    return null;
  }

  console.log('Guest signed in:', data.user?.id);
  return data.user?.id ?? null;
}

/*
import { supabase } from './supabaseClient';
import { User } from '@supabase/supabase-js'; // import Supabase User type

/**
 * Sign in a guest user using Supabase anonymous auth.
 * Returns the user ID for the session.
 
export async function signInGuest(): Promise<string | null> {
  try {
    const { data, error } = await supabase.auth.signInWithOtp({
      email: `guest+${Date.now()}@example.com`,
    });

    if (error) {
      console.error('Guest sign-in error:', error.message);
      return null;
    }

    // TypeScript fix: explicitly assert data.user as User | null
    const user = data.user as User | null;

    return user?.id || null;
  } catch (err) {
    console.error('Unexpected error in signInGuest:', err);
    return null;
  }
} */