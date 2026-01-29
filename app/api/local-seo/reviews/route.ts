import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { generateReviewResponses } from '@/utils/openai/local-seo'
import { Review } from '@/lib/types/local-seo'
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

    const { reviews, projectId } = body

    if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
      return NextResponse.json(
        { error: 'Reviews array is required and must not be empty' },
        { status: 400 }
      )
    }

    // Validate reviews structure
    const validReviews: Review[] = reviews.map((review: any) => ({
      id: review.id,
      rating: review.rating || 5,
      text: review.text || '',
      author: review.author,
      date: review.date,
      platform: review.platform,
    }))

    // Generate review responses
    const responses = await generateReviewResponses(validReviews)

    // Save analysis results if projectId is provided
    if (user && projectId) {
      await saveAnalysisResults(
        projectId,
        'reviews',
        { reviews: validReviews },
        { responses }
      )
    }

    return NextResponse.json({
      success: true,
      responses,
    })
  } catch (error) {
    console.error('Error in review response generation:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
