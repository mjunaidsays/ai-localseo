'use client'

import { useEffect, useState } from 'react'
import { CitationAnalysis, LocalSEOAnalysis } from '@/lib/types/local-seo'
import ButtonSeobot from '../ui/ButtonSeobot'

interface CitationAnalyzerProps {
  projectId?: string
  selectedAnalysis?: LocalSEOAnalysis | null
}

export default function CitationAnalyzer({ projectId, selectedAnalysis }: CitationAnalyzerProps) {
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [napData, setNapData] = useState({
    name: '',
    address: '',
    phone: '',
  })
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<CitationAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)
  const isGuestMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'guest'

  useEffect(() => {
    if (!selectedAnalysis) return
    if (selectedAnalysis.analysis_type !== 'citations') return
    if (typeof selectedAnalysis.input_data?.websiteUrl === 'string') {
      setWebsiteUrl(selectedAnalysis.input_data.websiteUrl)
    }
    if (selectedAnalysis.input_data?.napData) {
      setNapData(selectedAnalysis.input_data.napData as { name: string; address: string; phone: string })
    }
    setAnalysis((selectedAnalysis.results as CitationAnalysis) || null)
    setError(null)
  }, [selectedAnalysis])

  const handleAnalyze = async () => {
    if (!websiteUrl || !napData.name || !napData.address || !napData.phone) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/local-seo/citations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          websiteUrl,
          napData,
          projectId,
          mode: isGuestMode ? 'guest' : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze citations')
      }

      setAnalysis(data.citationAnalysis)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Citation Analyzer</h2>
        <p className="text-gray-400">
          Analyze your online citations and get recommendations for improving your local presence.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 space-y-4">
        <div>
          <label className="block text-white font-medium mb-2">Website URL *</label>
          <input
            type="url"
            placeholder="https://yourbusiness.com"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Business Name *</label>
          <input
            type="text"
            value={napData.name}
            onChange={(e) => setNapData({ ...napData, name: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Address *</label>
          <input
            type="text"
            value={napData.address}
            onChange={(e) => setNapData({ ...napData, address: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">Phone *</label>
          <input
            type="text"
            value={napData.phone}
            onChange={(e) => setNapData({ ...napData, phone: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
          />
        </div>
        <ButtonSeobot
          variant="primary"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading ? 'Analyzing...' : 'Analyze Citations'}
        </ButtonSeobot>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Results */}
      {analysis && (
        <div className="space-y-6">
          {/* Score */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Citation Analysis</h3>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary-green">
                  {analysis.citationScore}
                </div>
                <div className="text-sm text-gray-400">Citation Score</div>
              </div>
            </div>
            <div className="mt-4 text-gray-300">
              Estimated existing citations: <span className="text-white font-medium">{analysis.existingCitations}</span>
            </div>
          </div>

          {/* Opportunities */}
          {analysis.opportunities && analysis.opportunities.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Citation Opportunities</h3>
              <div className="space-y-3">
                {analysis.opportunities.map((opp, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-800 p-4 rounded border border-gray-700"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-white font-medium">{opp.platform}</h4>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          opp.priority === 'high'
                            ? 'bg-red-500/20 text-red-400'
                            : opp.priority === 'medium'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        {opp.priority} priority
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm mb-2">{opp.reason}</p>
                    {opp.url && (
                      <a
                        href={opp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-green text-sm hover:underline"
                      >
                        {opp.url}
                      </a>
                    )}
                    {opp.submissionNotes && (
                      <div className="mt-2 text-gray-400 text-sm">
                        <strong>Notes:</strong> {opp.submissionNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Issues */}
          {analysis.issues && analysis.issues.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Issues Found</h3>
              <div className="space-y-3">
                {analysis.issues.map((issue, idx) => (
                  <div
                    key={idx}
                    className="bg-red-500/10 border border-red-500/50 p-4 rounded"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-red-400 font-medium capitalize">{issue.type}</span>
                      <span className="text-gray-400">on</span>
                      <span className="text-white">{issue.platform}</span>
                    </div>
                    <p className="text-gray-300 text-sm">{issue.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Recommendations</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-300">
                {analysis.recommendations.map((rec, idx) => (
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
