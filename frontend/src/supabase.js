
import { createClient } from "@supabase/supabase-js";

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

console.log("Supabase URL loaded:", Boolean(supabaseUrl));
console.log("Supabase Key loaded:", Boolean(supabaseKey));

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase environment variables are not loading.");
}

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
