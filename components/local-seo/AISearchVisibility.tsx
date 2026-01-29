'use client'

import { useEffect, useState } from 'react'
import { AISearchVisibilityResult, LocalSEOAnalysis } from '@/lib/types/local-seo'
import ButtonSeobot from '../ui/ButtonSeobot'

interface AISearchVisibilityProps {
  projectId?: string
  selectedAnalysis?: LocalSEOAnalysis | null
}

export default function AISearchVisibility({ projectId, selectedAnalysis }: AISearchVisibilityProps) {
  const [businessName, setBusinessName] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [city, setCity] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AISearchVisibilityResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [expandedQueries, setExpandedQueries] = useState<Set<number>>(new Set())
  const isGuestMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'guest'

  useEffect(() => {
    if (!selectedAnalysis) return
    if (selectedAnalysis.analysis_type !== ('ai_visibility' as any)) return
    if (typeof selectedAnalysis.input_data?.businessName === 'string') {
      setBusinessName(selectedAnalysis.input_data.businessName)
    }
    if (typeof selectedAnalysis.input_data?.businessType === 'string') {
      setBusinessType(selectedAnalysis.input_data.businessType)
    }
    if (typeof selectedAnalysis.input_data?.city === 'string') {
      setCity(selectedAnalysis.input_data.city)
    }
    setResults((selectedAnalysis.results as AISearchVisibilityResult) || null)
    setExpandedQueries(new Set())
    setError(null)
  }, [selectedAnalysis])

  const handleCheck = async () => {
    if (!businessName || !businessType || !city) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)
    setExpandedQueries(new Set())

    try {
      const response = await fetch('/api/local-seo/ai-visibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName,
          businessType,
          city,
          projectId,
          mode: isGuestMode ? 'guest' : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to check AI visibility')
      }

      setResults(data.result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const toggleQuery = (index: number) => {
    const newExpanded = new Set(expandedQueries)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedQueries(newExpanded)
  }

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return 'bg-green-500/20 text-green-400'
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400'
      case 'low':
        return 'bg-orange-500/20 text-orange-400'
      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">AI Search Visibility Checker</h2>
        <p className="text-gray-400">
          Check if your business appears when users ask AI assistants for local recommendations
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-4">
        <div>
          <label className="block text-white font-medium mb-2">Business Name</label>
          <input
            type="text"
            placeholder="e.g., ABC Plumbing"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Business Type</label>
          <input
            type="text"
            placeholder="e.g., plumber, restaurant, dentist"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">City</label>
          <input
            type="text"
            placeholder="e.g., Austin, TX or New York, NY"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
            disabled={loading}
          />
        </div>
        <ButtonSeobot variant="primary" onClick={handleCheck} disabled={loading}>
          {loading ? 'Querying AI assistants...' : 'Check Visibility'}
        </ButtonSeobot>
      </div>

      {loading && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 text-center">
          <div className="text-primary-green font-mono mb-2">Querying AI assistants...</div>
          <div className="text-gray-400 text-sm">This may take around 10-15 seconds and you will have an audit generated.</div>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Score Card */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Visibility Score</h3>
              <div className="text-right">
                <div className="text-4xl font-bold text-primary-green">
                  {results.visibilityScore}%
                </div>
                <div className="text-sm text-gray-400">
                  {results.mentionedCount} of {results.totalQueries} queries
                </div>
              </div>
            </div>
            <div
              className={`p-4 rounded ${
                results.visibilityScore >= 80
                  ? 'bg-green-500/10 border border-green-500'
                  : results.visibilityScore >= 50
                  ? 'bg-yellow-500/10 border border-yellow-500'
                  : 'bg-red-500/10 border border-red-500'
              }`}
            >
              <p
                className={`font-medium ${
                  results.visibilityScore >= 80
                    ? 'text-green-400'
                    : results.visibilityScore >= 50
                    ? 'text-yellow-400'
                    : 'text-red-400'
                }`}
              >
                {results.visibilityScore >= 80
                  ? '✓ Excellent visibility in AI assistants'
                  : results.visibilityScore >= 50
                  ? '⚠ Moderate visibility - room for improvement'
                  : '✗ Low visibility - your business is not appearing in most AI responses'}
              </p>
            </div>
          </div>

          {/* Query Results */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4">Query Results</h3>
            <div className="space-y-4">
              {results.queries.map((queryResult, idx) => (
                <div
                  key={idx}
                  className="bg-gray-800 border border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="text-white font-medium mb-1">{queryResult.query}</div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-1 rounded text-xs bg-blue-500/20 text-blue-400">
                          {queryResult.aiProvider.toUpperCase()}
                        </span>
                        {queryResult.mentioned ? (
                          <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-400 flex items-center gap-1">
                            <span>✓</span> Mentioned
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded text-xs bg-red-500/20 text-red-400 flex items-center gap-1">
                            <span>✗</span> Not Mentioned
                          </span>
                        )}
                        {queryResult.confidence !== 'none' && (
                          <span
                            className={`px-2 py-1 rounded text-xs capitalize ${getConfidenceColor(
                              queryResult.confidence
                            )}`}
                          >
                            {queryResult.confidence} confidence
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleQuery(idx)}
                      className="text-gray-400 hover:text-white text-sm px-3 py-1 rounded hover:bg-gray-700"
                    >
                      {expandedQueries.has(idx) ? 'Hide' : 'Show'} Response
                    </button>
                  </div>
                  {expandedQueries.has(idx) && (
                    <div className="mt-3 pt-3 border-t border-gray-700">
                      <div className="text-sm text-gray-400 mb-1">AI Response:</div>
                      <div className="text-gray-300 whitespace-pre-wrap bg-gray-900 p-3 rounded text-sm">
                        {queryResult.response}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          {results.recommendations && results.recommendations.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Recommendations</h3>
              <div className="space-y-3">
                <p className="text-gray-400 text-sm mb-3">
                  {results.visibilityScore === 0
                    ? 'Your business isn\'t showing up in AI search. This matters because an increasing percentage of users now use AI assistants for local recommendations.'
                    : results.visibilityScore < 50
                    ? 'Improving your AI visibility can significantly impact your local business discovery.'
                    : 'Keep optimizing to maintain and improve your AI visibility.'}
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-300">
                  {results.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
