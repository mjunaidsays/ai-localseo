'use client'

import { useEffect, useState } from 'react'
import { LocalSEOAnalysis, NAPData, NAPConsistencyReport } from '@/lib/types/local-seo'
import ButtonSeobot from '../ui/ButtonSeobot'

interface NAPCheckerProps {
  projectId?: string
  selectedAnalysis?: LocalSEOAnalysis | null
}

export default function NAPChecker({ projectId, selectedAnalysis }: NAPCheckerProps) {
  const [napEntries, setNapEntries] = useState<NAPData[]>([
    { source: 'website', name: '', address: '', phone: '' },
  ])
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<NAPConsistencyReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const isGuestMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'guest'

  useEffect(() => {
    if (!selectedAnalysis) return
    if (selectedAnalysis.analysis_type !== 'nap_check') return
    const nextEntries = (selectedAnalysis.input_data?.napData as NAPData[] | undefined) || undefined
    if (nextEntries && Array.isArray(nextEntries) && nextEntries.length > 0) {
      setNapEntries(nextEntries)
    }
    setReport((selectedAnalysis.results as NAPConsistencyReport) || null)
    setError(null)
  }, [selectedAnalysis])

  const addNapEntry = () => {
    setNapEntries([...napEntries, { source: '', name: '', address: '', phone: '' }])
  }

  const removeNapEntry = (index: number) => {
    setNapEntries(napEntries.filter((_, i) => i !== index))
  }

  const updateNapEntry = (index: number, field: keyof NAPData, value: string) => {
    const updated = [...napEntries]
    updated[index] = { ...updated[index], [field]: value }
    setNapEntries(updated)
  }

  const handleAnalyze = async () => {
    // Validate entries
    const validEntries = napEntries.filter(
      (entry) => entry.name && entry.address && entry.phone
    )

    if (validEntries.length < 1) {
      setError('Please provide at least one complete NAP entry')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/local-seo/nap-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          napData: validEntries,
          projectId,
          mode: isGuestMode ? 'guest' : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze NAP')
      }

      setReport(data.report)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">NAP Consistency Checker</h2>
        <p className="text-gray-400">
          Enter your business Name, Address, and Phone from different sources to check consistency.
        </p>
      </div>

      {/* NAP Entry Forms */}
      <div className="space-y-4">
        {napEntries.map((entry, index) => (
          <div
            key={index}
            className="bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-3"
          >
            <div className="flex items-center justify-between mb-2">
              <label className="text-white font-medium">
                Source {index + 1} {index === 0 && '(Required)'}
              </label>
              {napEntries.length > 1 && (
                <button
                  onClick={() => removeNapEntry(index)}
                  className="text-red-400 hover:text-red-300 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="Source (e.g., website, Google, Yelp)"
              value={entry.source}
              onChange={(e) => updateNapEntry(index, 'source', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
            />
            <input
              type="text"
              placeholder="Business Name"
              value={entry.name}
              onChange={(e) => updateNapEntry(index, 'name', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
            />
            <input
              type="text"
              placeholder="Address"
              value={entry.address}
              onChange={(e) => updateNapEntry(index, 'address', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
            />
            <input
              type="text"
              placeholder="Phone Number"
              value={entry.phone}
              onChange={(e) => updateNapEntry(index, 'phone', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500"
            />
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <ButtonSeobot
          variant="secondary"
          onClick={addNapEntry}
          disabled={loading}
        >
          Add Another Source
        </ButtonSeobot>
        <ButtonSeobot
          variant="primary"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading ? 'Analyzing...' : 'Check Consistency'}
        </ButtonSeobot>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Results */}
      {report && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Analysis Results</h3>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary-green">
                {report.consistencyScore}
              </div>
              <div className="text-sm text-gray-400">Consistency Score</div>
            </div>
          </div>

          <div className={`p-4 rounded ${report.isConsistent ? 'bg-green-500/10 border border-green-500' : 'bg-yellow-500/10 border border-yellow-500'}`}>
            <p className={`font-medium ${report.isConsistent ? 'text-green-400' : 'text-yellow-400'}`}>
              {report.isConsistent
                ? '✓ NAP data is consistent across all sources'
                : '⚠ NAP inconsistencies detected'}
            </p>
          </div>

          {report.discrepancies.length > 0 && (
            <div>
              <h4 className="text-white font-semibold mb-2">Discrepancies Found:</h4>
              <div className="space-y-2">
                {report.discrepancies.map((disc, idx) => (
                  <div key={idx} className="bg-gray-800 p-3 rounded">
                    <div className="text-primary-green font-medium capitalize mb-1">
                      {disc.field}:
                    </div>
                    <div className="text-gray-300 text-sm">
                      Sources: {disc.sources.join(', ')}
                    </div>
                    <div className="text-gray-400 text-sm mt-1">
                      Variations: {disc.variations.join(' | ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h4 className="text-white font-semibold mb-2">Standardized NAP:</h4>
            <div className="bg-gray-800 p-4 rounded space-y-2">
              <div>
                <span className="text-gray-400">Name: </span>
                <span className="text-white">{report.standardizedNAP.name}</span>
              </div>
              <div>
                <span className="text-gray-400">Address: </span>
                <span className="text-white">{report.standardizedNAP.address}</span>
              </div>
              <div>
                <span className="text-gray-400">Phone: </span>
                <span className="text-white">{report.standardizedNAP.phone}</span>
              </div>
            </div>
          </div>

          {report.recommendations.length > 0 && (
            <div>
              <h4 className="text-white font-semibold mb-2">Recommendations:</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-300">
                {report.recommendations.map((rec, idx) => (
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
