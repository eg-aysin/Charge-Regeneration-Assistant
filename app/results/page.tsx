'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { MatchResultsBatch } from '@/lib/types'
import { Loader } from 'lucide-react'
import Link from 'next/link'

export default function ResultsPage() {
  const searchParams = useSearchParams()
  const batchId = searchParams.get('batchId')
  const [batch, setBatch] = useState<MatchResultsBatch | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [activeTab, setActiveTab] = useState('summary')
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (batchId) fetchResults()
    else setIsLoading(false)
  }, [batchId])

  const fetchResults = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/results?batchId=${batchId}&format=json`)
      const data = await response.json()
      if (data.success) setBatch(data.data)
    } catch {
      console.error('Failed to load results')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = async () => {
    if (!batchId) return
    try {
      setIsExporting(true)
      const response = await fetch(`/api/results?batchId=${batchId}&format=checklist`)
      const text = await response.text()
      const el = document.createElement('a')
      el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text))
      el.setAttribute('download', `checklist-${batchId}.txt`)
      el.style.display = 'none'
      document.body.appendChild(el)
      el.click()
      document.body.removeChild(el)
    } catch {
      console.error('Export failed')
    } finally {
      setIsExporting(false)
    }
  }

  const toggleItem = (id: string) => {
    const next = new Set(selectedItems)
    next.has(id) ? next.delete(id) : next.add(id)
    setSelectedItems(next)
  }

  const toggleAll = (ids: string[]) => {
    const allSelected = ids.every(id => selectedItems.has(id))
    const next = new Set(selectedItems)
    if (allSelected) ids.forEach(id => next.delete(id))
    else ids.forEach(id => next.add(id))
    setSelectedItems(next)
  }

  if (!batchId) {
    return (
      <div>
        <h1 className="text-xl font-bold text-[#333] mb-4">Match Results</h1>
        <div className="ns-portlet">
          <div className="p-8 text-center">
            <p className="text-sm text-[#555] mb-3">No batch selected. Upload charges first to view results.</p>
            <Link href="/upload" className="ns-btn">Go to Upload</Link>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-5 h-5 text-[#1a6faf] animate-spin mr-2" />
        <span className="text-xs text-[#555]">Loading results...</span>
      </div>
    )
  }

  if (!batch) {
    return (
      <div>
        <h1 className="text-xl font-bold text-[#333] mb-4">Match Results</h1>
        <div className="ns-portlet p-6 text-center">
          <p className="text-sm text-[#555]">Batch not found or expired. Please re-upload the file.</p>
        </div>
      </div>
    )
  }

  const matchedResults = batch.results.filter(r => !r.requiresManualReview)
  const reviewResults = batch.results.filter(r => r.requiresManualReview)
  const successRate = Math.round((batch.summary.matched / batch.summary.total) * 100)

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-[#333]">Match Results</h1>
          <p className="text-[11px] text-[#888] mt-0.5">Batch: <span className="font-mono">{batchId}</span></p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="ns-btn"
          >
            {isExporting ? 'Exporting...' : 'Export Checklist'}
          </button>
          <Link href="/upload" className="ns-btn-secondary">
            Upload New File
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4">

          {/* NS-style Tab Panel */}
          <div className="ns-portlet">
            {/* Tabs - NS style inline tabs */}
            <div className="border-b border-[#c5ccda] bg-white">
              <div className="flex px-1 pt-1">
                {[
                  { id: 'summary', label: 'Summary' },
                  { id: 'matched', label: `Ready to Update (${matchedResults.length})` },
                  { id: 'review', label: `Needs Review (${reviewResults.length})` },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 text-xs font-medium border border-b-0 mr-1 rounded-t-sm transition-colors ${
                      activeTab === tab.id
                        ? 'bg-white border-[#c5ccda] text-[#1a6faf] -mb-px z-10'
                        : 'bg-[#e9ecef] border-[#c5ccda] text-[#555] hover:bg-[#dde0e5]'
                    }`}
                    style={activeTab === tab.id ? { borderBottomColor: 'white' } : {}}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Summary Tab */}
            {activeTab === 'summary' && (
              <div className="p-5">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {[
                    { label: 'Total Charges', value: batch.summary.total, color: 'text-[#333]' },
                    { label: 'Matched', value: batch.summary.matched, color: 'text-green-700' },
                    { label: 'Needs Review', value: batch.summary.requiresReview, color: 'text-orange-700' },
                    { label: 'Success Rate', value: `${successRate}%`, color: 'text-[#1a6faf]' },
                  ].map(card => (
                    <div key={card.label} className="ns-portlet p-3">
                      <p className="text-[10px] text-[#777] uppercase font-bold tracking-wide mb-1">{card.label}</p>
                      <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-[#888] border-t border-[#e8ecef] pt-3">
                  Processed in {batch.summary.processingTimeMs}ms
                </div>
              </div>
            )}

            {/* Ready to Update Tab */}
            {activeTab === 'matched' && (
              <>
                {/* Toolbar */}
                <div className="px-3 py-2 bg-[#f5f7fa] border-b border-[#c5ccda] flex items-center space-x-3">
                  <label className="flex items-center space-x-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={matchedResults.length > 0 && matchedResults.every(r => selectedItems.has(r.chargeId))}
                      onChange={() => toggleAll(matchedResults.map(r => r.chargeId))}
                      className="w-3.5 h-3.5"
                    />
                    <span className="text-[#555]">Select All</span>
                  </label>
                  {selectedItems.size > 0 && (
                    <span className="text-[10px] text-[#888]">{selectedItems.size} selected</span>
                  )}
                </div>

                {matchedResults.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#777]">No matched charges.</div>
                ) : (
                  <table className="ns-table">
                    <thead>
                      <tr>
                        <th className="w-8">
                          <input
                            type="checkbox"
                            checked={matchedResults.every(r => selectedItems.has(r.chargeId))}
                            onChange={() => toggleAll(matchedResults.map(r => r.chargeId))}
                            className="w-3.5 h-3.5"
                          />
                        </th>
                        <th>Charge ID</th>
                        <th>PO Number</th>
                        <th>Category</th>
                        <th>Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matchedResults.map(result => (
                        <tr key={result.chargeId}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedItems.has(result.chargeId)}
                              onChange={() => toggleItem(result.chargeId)}
                              className="w-3.5 h-3.5"
                            />
                          </td>
                          <td className="font-bold text-[#1a6faf]">{result.chargeId}</td>
                          <td className="font-mono">{result.matchedPONumber}</td>
                          <td>{result.matchedProjectCategory}</td>
                          <td>
                            <span className="ns-badge-green">
                              {Math.round(result.matchConfidence * 100)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}

            {/* Needs Review Tab */}
            {activeTab === 'review' && (
              <>
                <div className="px-3 py-2 bg-[#f5f7fa] border-b border-[#c5ccda] flex items-center space-x-3">
                  <label className="flex items-center space-x-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reviewResults.length > 0 && reviewResults.every(r => selectedItems.has(r.chargeId))}
                      onChange={() => toggleAll(reviewResults.map(r => r.chargeId))}
                      className="w-3.5 h-3.5"
                    />
                    <span className="text-[#555]">Select All</span>
                  </label>
                  {selectedItems.size > 0 && (
                    <span className="text-[10px] text-[#888]">{selectedItems.size} selected</span>
                  )}
                </div>

                {reviewResults.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#777]">All charges matched successfully.</div>
                ) : (
                  <table className="ns-table">
                    <thead>
                      <tr>
                        <th className="w-8">
                          <input
                            type="checkbox"
                            checked={reviewResults.every(r => selectedItems.has(r.chargeId))}
                            onChange={() => toggleAll(reviewResults.map(r => r.chargeId))}
                            className="w-3.5 h-3.5"
                          />
                        </th>
                        <th>Charge ID</th>
                        <th>Reason</th>
                        <th>Confidence</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviewResults.map(result => (
                        <tr key={result.chargeId}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedItems.has(result.chargeId)}
                              onChange={() => toggleItem(result.chargeId)}
                              className="w-3.5 h-3.5"
                            />
                          </td>
                          <td className="font-bold text-[#1a6faf]">{result.chargeId}</td>
                          <td className="text-[#666]">{result.reviewReason}</td>
                          <td>
                            <span className={result.matchConfidence > 0 ? 'ns-badge-orange' : 'ns-badge-gray'}>
                              {Math.round(result.matchConfidence * 100)}%
                            </span>
                          </td>
                          <td>
                            <Link href="/mapping-rules" className="ns-link">
                              Add Rule
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Sidebar Summary */}
        <div className="space-y-4">
          <div className="ns-portlet">
            <div className="ns-section-header">
              <span className="mr-2 text-[10px]">▼</span>
              Summary
            </div>
            <div className="p-4">
              <table className="w-full">
                <tbody className="text-xs">
                  {[
                    { label: 'Total Charges', value: batch.summary.total, cls: 'text-[#333] font-bold' },
                    { label: 'Matched', value: batch.summary.matched, cls: 'text-green-700 font-bold' },
                    { label: 'Needs Review', value: batch.summary.requiresReview, cls: 'text-orange-700 font-bold' },
                    { label: 'Success Rate', value: `${successRate}%`, cls: 'text-[#1a6faf] font-bold' },
                    { label: 'Processed in', value: `${batch.summary.processingTimeMs}ms`, cls: 'text-[#555]' },
                  ].map(row => (
                    <tr key={row.label} className="border-b border-[#e8ecef]">
                      <td className="py-1.5 text-[#777]">{row.label}</td>
                      <td className={`py-1.5 text-right ${row.cls}`}>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-4 pt-3 border-t border-[#e8ecef]">
                <button onClick={handleExport} disabled={isExporting} className="ns-btn w-full text-center">
                  {isExporting ? 'Exporting...' : 'Export Checklist'}
                </button>
              </div>
            </div>
          </div>

          {/* NS Note */}
          <div className="ns-portlet">
            <div className="ns-section-header">
              <span className="mr-2 text-[10px]">▼</span>
              Next Steps
            </div>
            <div className="p-4">
              <ol className="space-y-2">
                {[
                  'Export the checklist above',
                  'Open NetSuite → Transactions → Billing → Charges',
                  'Find each charge by ID',
                  'Click Edit → add PO Number and Category',
                  'Save each charge',
                ].map((step, i) => (
                  <li key={i} className="flex space-x-2 items-start">
                    <span className="text-[10px] font-bold text-[#1a6faf] flex-shrink-0 mt-0.5">{i + 1}.</span>
                    <span className="text-xs text-[#555]">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
