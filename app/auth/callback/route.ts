import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { appOrigin } from '@/lib/app-origin';

export async function GET(request: NextRequest) {
  const origin = appOrigin();
  if (!origin) return new NextResponse('Authentication callback is not configured.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  const code = request.nextUrl.searchParams.get('code');
  const flowId = request.nextUrl.searchParams.get('sb_flow_id');
  let destination = '/signup/confirmation';
  if (code && code.length <= 2048 && (!flowId || flowId.length <= 2048)) {
    try {
      const client = await createClient();
      const { error } = await client.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
      if (!error) destination = '/onboarding';
    } catch { /* Never put auth codes or backend errors into a URL or log. */ }
  }
  // No user-controlled "next" destination or request-host redirect.
  const response = NextResponse.redirect(new URL(destination, origin));
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}
