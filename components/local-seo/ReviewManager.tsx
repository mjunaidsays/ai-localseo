'use client'

import { useEffect, useState } from 'react'
import { LocalSEOAnalysis, Review, ReviewResponse } from '@/lib/types/local-seo'
import ButtonSeobot from '../ui/ButtonSeobot'

interface ReviewManagerProps {
  projectId?: string
  selectedAnalysis?: LocalSEOAnalysis | null
}

export default function ReviewManager({ projectId, selectedAnalysis }: ReviewManagerProps) {
  const [reviews, setReviews] = useState<Review[]>([
    { rating: 5, text: '', author: '', platform: '' },
  ])
  const [loading, setLoading] = useState(false)
  const [responses, setResponses] = useState<ReviewResponse[]>([])
  const [error, setError] = useState<string | null>(null)
  const isGuestMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'guest'

  useEffect(() => {
    if (!selectedAnalysis) return
    if (selectedAnalysis.analysis_type !== 'reviews') return
    const savedReviews = (selectedAnalysis.input_data?.reviews as Review[] | undefined) || undefined
    if (savedReviews && Array.isArray(savedReviews) && savedReviews.length > 0) {
      setReviews(savedReviews)
    }
    const savedResponses = (selectedAnalysis.results?.responses as ReviewResponse[] | undefined) || []
    setResponses(savedResponses)
    setError(null)
  }, [selectedAnalysis])

  const addReview = () => {
    setReviews([...reviews, { rating: 5, text: '', author: '', platform: '' }])
  }

  const removeReview = (index: number) => {
    setReviews(reviews.filter((_, i) => i !== index))
  }

  const updateReview = (index: number, field: keyof Review, value: any) => {
    const updated = [...reviews]
    updated[index] = { ...updated[index], [field]: value }
    setReviews(updated)
  }

  const handleGenerate = async () => {
    const validReviews = reviews.filter((r) => r.text.trim().length > 0)

    if (validReviews.length === 0) {
      setError('Please add at least one review with text')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/local-seo/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviews: validReviews,
          projectId,
          mode: isGuestMode ? 'guest' : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate responses')
      }

      setResponses(data.responses)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Review Response Generator</h2>
        <p className="text-gray-400">
          Generate professional, personalized responses to customer reviews automatically.
        </p>
      </div>

      {/* Review Input Forms */}
      <div className="space-y-4">
        {reviews.map((review, index) => (
          <div
            key={index}
            className="bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-3"
          >
            <div className="flex items-center justify-between mb-2">
              <label className="text-white font-medium">Review {index + 1}</label>
              {reviews.length > 1 && (
                <button
                  onClick={() => removeReview(index)}
                  className="text-red-400 hover:text-red-300 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-gray-400 text-sm mb-1">Rating</label>
                <select
                  value={review.rating}
                  onChange={(e) => updateReview(index, 'rating', parseInt(e.target.value))}
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Author (optional)</label>
                <input
                  type="text"
                  value={review.author || ''}
                  onChange={(e) => updateReview(index, 'author', e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Platform (optional)</label>
                <input
                  type="text"
                  value={review.platform || ''}
                  onChange={(e) => updateReview(index, 'platform', e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Review Text *</label>
              <textarea
                value={review.text}
                onChange={(e) => updateReview(index, 'text', e.target.value)}
                rows={3}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                placeholder="Enter the review text..."
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <ButtonSeobot variant="secondary" onClick={addReview} disabled={loading}>
          Add Another Review
        </ButtonSeobot>
        <ButtonSeobot variant="primary" onClick={handleGenerate} disabled={loading}>
          {loading ? 'Generating Responses...' : 'Generate Responses'}
        </ButtonSeobot>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Generated Responses */}
      {responses.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white">Generated Responses</h3>
          {responses.map((response, idx) => (
            <div
              key={idx}
              className="bg-gray-900 border border-gray-800 rounded-lg p-6 space-y-4"
            >
              {/* Original Review */}
              <div className="bg-gray-800 p-4 rounded border border-gray-700">
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-yellow-400">
                    {'★'.repeat(response.originalReview.rating)}
                    {'☆'.repeat(5 - response.originalReview.rating)}
                  </div>
                  {response.originalReview.author && (
                    <span className="text-gray-400 text-sm">
                      by {response.originalReview.author}
                    </span>
                  )}
                  {response.originalReview.platform && (
                    <span className="text-gray-500 text-sm">on {response.originalReview.platform}</span>
                  )}
                </div>
                <p className="text-gray-300">{response.originalReview.text}</p>
              </div>

              {/* Generated Response */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-primary-green font-medium">Suggested Response</span>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      response.tone === 'professional'
                        ? 'bg-blue-500/20 text-blue-400'
                        : response.tone === 'friendly'
                        ? 'bg-green-500/20 text-green-400'
                        : response.tone === 'apologetic'
                        ? 'bg-orange-500/20 text-orange-400'
                        : 'bg-purple-500/20 text-purple-400'
                    }`}
                  >
                    {response.tone}
                  </span>
                </div>
                <div className="bg-primary-green/10 border border-primary-green/50 p-4 rounded">
                  <p className="text-white whitespace-pre-wrap">{response.suggestedResponse}</p>
                </div>
                {response.keyPoints && response.keyPoints.length > 0 && (
                  <div className="mt-3">
                    <p className="text-gray-400 text-sm mb-1">Key Points Addressed:</p>
                    <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
                      {response.keyPoints.map((point, pIdx) => (
                        <li key={pIdx}>{point}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
