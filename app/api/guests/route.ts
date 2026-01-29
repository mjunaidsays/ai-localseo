import { NextRequest, NextResponse } from 'next/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name } = body

    if (!email || !name) {
      return NextResponse.json(
        { error: 'Email and name are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Use service role client to bypass RLS for guest user inserts
    // This is safe because we're only inserting into guest_users table (not auth.users)
    const supabase = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )

    // Insert or update guest user (upsert by email)
    // This uses the anon key through the server client, which respects RLS
    const { error } = await supabase
      .from('guest_users')
      .upsert(
        {
          email: email.trim().toLowerCase(),
          full_name: name.trim(),
          last_seen_at: new Date().toISOString(),
        },
        {
          onConflict: 'email',
        }
      )

    if (error) {
      console.error('Error saving guest user:', error)
      // Don't fail the request - guest mode should still work even if DB write fails
      // This is just for analytics/lead tracking
      return NextResponse.json(
        { 
          success: false, 
          error: 'Failed to save guest info',
          warning: 'Guest session will still work'
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in /api/guests:', error)
    // Don't fail - guest mode should work even if this fails
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        warning: 'Guest session will still work'
      },
      { status: 500 }
    )
  }
}
