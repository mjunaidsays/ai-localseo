import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { analyzeCitations } from '@/utils/openai/local-seo'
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
      trackAPICall('/api/local-seo/citations', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
    const { websiteUrl, napData, projectId } = body

    if (!websiteUrl || !napData) {
      return NextResponse.json(
        { error: 'Website URL and NAP data are required' },
        { status: 400 }
      )
    }

    // Validate NAP data
    if (!napData.name || !napData.address || !napData.phone) {
      return NextResponse.json(
        { error: 'NAP data must include name, address, and phone' },
        { status: 400 }
      )
    }

    // Analyze citations
    const citationAnalysis = await analyzeCitations(websiteUrl, {
      name: napData.name,
      address: napData.address,
      phone: napData.phone,
    })

    // Save analysis results if projectId is provided
    if (projectId) {
      await saveAnalysisResults(
        projectId,
        'citations',
        { websiteUrl, napData },
        citationAnalysis
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/citations', 'POST', true, duration, userId)
    trackServerEvent('Citation Analysis Completed', {
      projectId,
      websiteUrl,
    }, userId)

    return NextResponse.json({
      success: true,
      citationAnalysis,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/citations', 'POST', false, duration, userId, errorMessage)
    console.error('Error in citation analysis:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
