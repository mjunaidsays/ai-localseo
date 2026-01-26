import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { checkAISearchVisibility } from '@/utils/openai/local-seo'
import { saveAnalysisResults } from '@/utils/database/local-seo'
import { trackAPICall, trackServerEvent } from '@/utils/mixpanel/server'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  let userId: string | undefined
  
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (!user) {
      const duration = Date.now() - startTime
      trackAPICall('/api/local-seo/ai-visibility', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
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
    if (projectId) {
      await saveAnalysisResults(
        projectId,
        'ai_visibility' as any, // Add to analysis_type union if needed
        { businessName, businessType, city },
        result
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/ai-visibility', 'POST', true, duration, userId)
    trackServerEvent('AI Visibility Check', {
      projectId,
      businessName,
      businessType,
      city,
    }, userId)

    return NextResponse.json({
      success: true,
      result,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/ai-visibility', 'POST', false, duration, userId, errorMessage)
    console.error('Error in AI search visibility check:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
