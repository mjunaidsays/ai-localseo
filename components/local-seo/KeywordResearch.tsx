'use client'

import { useEffect, useState } from 'react'
import { KeywordResearchResult, LocalSEOAnalysis } from '@/lib/types/local-seo'
import ButtonSeobot from '../ui/ButtonSeobot'

interface KeywordResearchProps {
  projectId?: string
  selectedAnalysis?: LocalSEOAnalysis | null
}

export default function KeywordResearch({ projectId, selectedAnalysis }: KeywordResearchProps) {
  const [businessType, setBusinessType] = useState('')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<KeywordResearchResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const isGuestMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'guest'

  useEffect(() => {
    if (!selectedAnalysis) return
    if (selectedAnalysis.analysis_type !== 'keyword_research') return
    if (typeof selectedAnalysis.input_data?.businessType === 'string') {
      setBusinessType(selectedAnalysis.input_data.businessType)
    }
    if (typeof selectedAnalysis.input_data?.location === 'string') {
      setLocation(selectedAnalysis.input_data.location)
    }
    setResults((selectedAnalysis.results as KeywordResearchResult) || null)
    setError(null)
  }, [selectedAnalysis])

  const handleResearch = async () => {
    if (!businessType || !location) {
      setError('Please enter both business type and location')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/local-seo/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessType,
          location,
          projectId,
          mode: isGuestMode ? 'guest' : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate keywords')
      }

      setResults(data.keywords)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Local Keyword Research</h2>
        <p className="text-gray-400">
          Discover location-based keywords that drive local customers to your business.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-4">
        <div>
          <label className="block text-white font-medium mb-2">Business Type / Category</label>
          <input
            type="text"
            placeholder="e.g., Plumber, Restaurant, Dentist, Hair Salon"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Location</label>
          <input
            type="text"
            placeholder="e.g., New York, NY or San Francisco, CA"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
          />
        </div>
        <ButtonSeobot
          variant="primary"
          onClick={handleResearch}
          disabled={loading}
        >
          {loading ? 'Researching Keywords...' : 'Generate Keywords'}
        </ButtonSeobot>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Primary Keywords */}
          {results.primaryKeywords && results.primaryKeywords.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Primary Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {results.primaryKeywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="bg-primary-green/20 text-primary-green px-3 py-1 rounded-full text-sm"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Near Me Keywords */}
          {results.nearMeKeywords && results.nearMeKeywords.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">"Near Me" Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {results.nearMeKeywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* All Keywords */}
          {results.keywords && results.keywords.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">All Keywords</h3>
              <div className="space-y-3">
                {results.keywords.map((keyword, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-800 p-4 rounded border border-gray-700"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-white font-medium">{keyword.keyword}</span>
                      <div className="flex gap-2">
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            keyword.difficulty === 'low'
                              ? 'bg-green-500/20 text-green-400'
                              : keyword.difficulty === 'medium'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {keyword.difficulty}
                        </span>
                        <span className="px-2 py-1 rounded text-xs bg-gray-700 text-gray-300">
                          {keyword.estimatedVolume}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-400 mb-2 capitalize">
                      Intent: {keyword.searchIntent}
                    </div>
                    {keyword.usage && keyword.usage.length > 0 && (
                      <div className="text-sm text-gray-300">
                        <span className="text-gray-400">Usage: </span>
                        {keyword.usage.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {results.recommendations && results.recommendations.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Recommendations</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-300">
                {results.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
