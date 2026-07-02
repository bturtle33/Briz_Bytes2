import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fails loudly at build/runtime instead of silently breaking data calls.
  // eslint-disable-next-line no-console
  console.warn(
    "Supabase env vars are missing. Copy .env.example to .env.local and fill in your project's URL and anon key."
  );
}

// Falling back to a placeholder URL (rather than throwing) keeps `next build`
// from crashing when env vars haven't been set yet — e.g. before you've
// added them in Vercel project settings. Any real Supabase call made with
// these placeholder values will fail at runtime with an obvious network
// error, which is easier to debug than a build that won't complete at all.
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key",
  {
    realtime: {
      params: { eventsPerSecond: 10 },
    },
  }
);
