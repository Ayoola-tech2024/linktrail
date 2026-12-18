import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnv } from "./env";
import type { Database } from "./types";

let serviceClient: SupabaseClient<Database> | null = null;

/**
 * Returns a singleton Supabase client configured with the private Service Role key.
 * Server-side only — never import this module in Client Components.
 */
export function getSupabaseAdmin(): SupabaseClient<Database> {
  if (serviceClient) {
    return serviceClient;
  }

  const { NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } =
    getServerEnv();

  serviceClient = createClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );

  return serviceClient;
}
