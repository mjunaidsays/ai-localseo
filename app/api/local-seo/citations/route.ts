import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { analyzeCitations } from '@/utils/openai/local-seo'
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
    if (user && projectId) {
      await saveAnalysisResults(
        projectId,
        'citations',
        { websiteUrl, napData },
        citationAnalysis
      )
    }

    return NextResponse.json({
      success: true,
      citationAnalysis,
    })
  } catch (error) {
    console.error('Error in citation analysis:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
