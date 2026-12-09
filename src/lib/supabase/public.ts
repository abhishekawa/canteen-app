import { createClient } from "@supabase/supabase-js";

// Creates the connection to Supabase using only the public (publishable) key.
// This is the same level of access a visitor's browser has.
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase settings are missing from .env.local");
  }

  return createClient(url, key, { auth: { persistSession: false } });
}