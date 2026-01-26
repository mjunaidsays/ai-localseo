import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { generateReviewResponses } from '@/utils/openai/local-seo'
import { Review } from '@/lib/types/local-seo'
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
      trackAPICall('/api/local-seo/reviews', 'POST', false, duration, undefined, 'Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    userId = user.id

    const body = await request.json()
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
    if (projectId) {
      await saveAnalysisResults(
        projectId,
        'reviews',
        { reviews: validReviews },
        { responses }
      )
    }

    const duration = Date.now() - startTime
    trackAPICall('/api/local-seo/reviews', 'POST', true, duration, userId)
    trackServerEvent('Review Response Generated', {
      projectId,
      reviewsCount: validReviews.length,
      responsesCount: responses.length,
    }, userId)

    return NextResponse.json({
      success: true,
      responses,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    trackAPICall('/api/local-seo/reviews', 'POST', false, duration, userId, errorMessage)
    console.error('Error in review response generation:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
