import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { supabaseConfig } from '@/lib/supabase/config';
import type { Database } from '@/lib/database.types';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const settings = supabaseConfig();
  if (settings) {
    const client = createServerClient<Database>(settings.url, settings.key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values, headers) {
          values.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    });
    await client.auth.getClaims();
  }
  // Never cache authenticated pages or authentication responses, even without a refresh.
  // Pages and actions independently authenticate; database RLS enforces authorization.
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/login', '/signup/:path*', '/join', '/onboarding/:path*', '/dashboard/:path*', '/auth/:path*'] };
