import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { generateLocalKeywords } from '@/utils/openai/local-seo'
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
      trackAPICall('/api/local-seo/keywords', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
    const { businessType, location, projectId } = body

    if (!businessType || !location) {
      return NextResponse.json(
        { error: 'Business type and location are required' },
        { status: 400 }
      )
    }

    // Generate local keywords
    const keywords = await generateLocalKeywords(businessType, location)

    // Save analysis results if projectId is provided
    if (projectId) {
      await saveAnalysisResults(
        projectId,
        'keyword_research',
        { businessType, location },
        keywords
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/keywords', 'POST', true, duration, userId)
    trackServerEvent('Keyword Research Completed', {
      projectId,
      businessType,
      location,
      keywordsCount: keywords?.keywords?.length || 0,
    }, userId)

    return NextResponse.json({
      success: true,
      keywords,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/keywords', 'POST', false, duration, userId, errorMessage)
    console.error('Error in keyword research:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
