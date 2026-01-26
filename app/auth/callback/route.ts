import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { getErrorRedirect, getStatusRedirect } from '@/utils/helpers';
import { trackServerEvent, identifyServerUser } from '@/utils/mixpanel/server';

export async function GET(request: NextRequest) {
  // The `/auth/callback` route is required for the server-side auth flow implemented
  // by the `@supabase/ssr` package. It exchanges an auth code for the user's session.
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    const supabase = createClient();

    const { error, data } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      trackServerEvent('Auth Callback Failed', {
        error: error.message,
        errorName: error.name,
      });
      return NextResponse.redirect(
        getErrorRedirect(
          `${requestUrl.origin}/signin`,
          error.name,
          "Sorry, we weren't able to log you in. Please try again."
        )
      );
    }

    // Track successful auth callback (magic link or OAuth)
    if (data?.user) {
      trackServerEvent('User Signed In', {
        method: 'callback',
        userId: data.user.id,
        email: data.user.email,
      }, data.user.id);
      
      // Identify user in Mixpanel
      identifyServerUser(data.user.id, {
        email: data.user.email,
        name: data.user.user_metadata?.full_name,
        signInMethod: 'callback',
      });
    }
  }

  // URL to redirect to after sign in process completes
  // Redirect to /app for Seobot functionality
  return NextResponse.redirect(
    getStatusRedirect(
      `${requestUrl.origin}/app`,
      'Success!',
      'You are now signed in.'
    )
  );
}
