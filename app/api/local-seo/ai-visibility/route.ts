import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { checkAISearchVisibility } from '@/utils/openai/local-seo'
import { saveAnalysisResults } from '@/utils/database/local-seo'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const isGuestMode = body?.mode === 'guest'

    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (!user && !isGuestMode) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { businessName, businessType, city, projectId } = body

    if (!businessName || !businessType || !city) {
      return NextResponse.json(
        { error: 'Business name, business type, and city are required' },
        { status: 400 }
      )
    }

    // Check AI search visibility
    const result = await checkAISearchVisibility(businessName, businessType, city)

    // Save analysis results if projectId is provided
    if (user && projectId) {
      await saveAnalysisResults(
        projectId,
        'ai_visibility' as any, // Add to analysis_type union if needed
        { businessName, businessType, city },
        result
      )
    }

    return NextResponse.json({
      success: true,
      result,
    })
  } catch (error) {
    console.error('Error in AI search visibility check:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
