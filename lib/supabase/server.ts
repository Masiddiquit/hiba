import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/lib/database.types';
import { supabaseConfig } from './config';

export async function createClient() {
  const config = supabaseConfig();
  if (!config) throw new Error('Supabase configuration is missing.');
  const jar = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. Proxy handles refresh and cache headers.
        }
      },
    },
  });
}
