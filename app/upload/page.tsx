'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { Upload, Loader } from 'lucide-react'

interface UploadResponse {
  success: boolean
  data?: {
    batchId: string
    charges: number
    summary: {
      total: number
      matched: number
      requiresReview: number
      processingTimeMs: number
    }
    checklist: string
  }
  error?: string
}

export default function UploadPage() {
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    upload: true,
    format: true,
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const toggle = (key: string) =>
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }))

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0])
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) handleFile(e.target.files[0])
  }

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setUploadResult({ success: false, error: 'Please upload a CSV or Excel file (.csv, .xlsx, .xls)' })
      return
    }

    setIsLoading(true)
    setUploadResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await fetch('/api/charges/upload', { method: 'POST', body: formData })
      const data = await response.json()
      setUploadResult(data)
    } catch {
      setUploadResult({ success: false, error: 'Failed to upload file. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-[#333]">Upload Charges</h1>
        <div className="flex items-center space-x-2">
          <a href="/sample-charges.csv" download className="ns-btn-secondary text-xs px-3 py-1">
            Download Sample CSV
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main - Upload */}
        <div className="lg:col-span-2 space-y-4">

          {/* Upload Section */}
          <div className="ns-portlet">
            {/* Section Header - NS style dark navy */}
            <button
              onClick={() => toggle('upload')}
              className="ns-section-header w-full text-left"
            >
              <span className="mr-2 text-[10px]">{expanded.upload ? '▼' : '▶'}</span>
              Upload Charges File
            </button>

            {expanded.upload && (
              <div className="p-5">
                <div
                  onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => !isLoading && fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-sm p-10 text-center cursor-pointer transition-colors ${
                    isDragging ? 'border-[#1a6faf] bg-[#e8f0fb]' : 'border-[#c5ccda] hover:border-[#1a6faf] bg-[#fafbfc]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={isLoading}
                  />

                  {isLoading ? (
                    <div className="space-y-2">
                      <Loader className="w-8 h-8 text-[#1a6faf] mx-auto animate-spin" />
                      <p className="text-sm text-[#555] font-medium">Processing file...</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="w-8 h-8 text-[#aaa] mx-auto" />
                      <p className="text-sm text-[#333] font-medium">Drag and drop file here</p>
                      <p className="text-xs text-[#888]">or click to browse</p>
                      <p className="text-xs text-[#aaa]">CSV, XLSX, or XLS</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Results after upload */}
          {uploadResult && (
            <div className="ns-portlet">
              {uploadResult.success && uploadResult.data ? (
                <>
                  <button className="ns-section-header w-full text-left">
                    <span className="mr-2 text-[10px]">▼</span>
                    Upload Results
                  </button>
                  <div className="p-5">
                    <div className="mb-4 p-3 bg-green-50 border border-green-300 rounded-sm">
                      <p className="text-xs font-bold text-green-800 mb-1">✓ Upload Successful</p>
                      <p className="text-xs text-green-700">Batch ID: <span className="font-mono">{uploadResult.data.batchId}</span></p>
                    </div>

                    {/* Summary table like NS */}
                    <table className="ns-table w-auto mb-4">
                      <tbody>
                        <tr>
                          <td className="font-bold text-[#555] w-36 bg-[#f5f5f5] border border-[#ddd]">Total Charges</td>
                          <td className="border border-[#ddd] px-3 py-1.5">{uploadResult.data.summary.total}</td>
                        </tr>
                        <tr>
                          <td className="font-bold text-[#555] bg-[#f5f5f5] border border-[#ddd]">Matched</td>
                          <td className="border border-[#ddd] px-3 py-1.5 text-green-700 font-bold">{uploadResult.data.summary.matched}</td>
                        </tr>
                        <tr>
                          <td className="font-bold text-[#555] bg-[#f5f5f5] border border-[#ddd]">Review Required</td>
                          <td className="border border-[#ddd] px-3 py-1.5 text-orange-700 font-bold">{uploadResult.data.summary.requiresReview}</td>
                        </tr>
                        <tr>
                          <td className="font-bold text-[#555] bg-[#f5f5f5] border border-[#ddd]">Processing Time</td>
                          <td className="border border-[#ddd] px-3 py-1.5">{uploadResult.data.summary.processingTimeMs}ms</td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="flex items-center space-x-3">
                      <Link href={`/results?batchId=${uploadResult.data.batchId}`} className="ns-btn">
                        View Results
                      </Link>
                      <button onClick={() => setUploadResult(null)} className="ns-btn-secondary">
                        Upload Another File
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <button className="ns-section-header w-full text-left bg-red-700">
                    <span className="mr-2 text-[10px]">▼</span>
                    Upload Error
                  </button>
                  <div className="p-4">
                    <p className="text-xs text-red-700">{uploadResult.error}</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar Info */}
        <div className="space-y-4">

          {/* File Format */}
          <div className="ns-portlet">
            <button
              onClick={() => toggle('format')}
              className="ns-section-header w-full text-left"
            >
              <span className="mr-2 text-[10px]">{expanded.format ? '▼' : '▶'}</span>
              File Format Requirements
            </button>
            {expanded.format && (
              <div className="p-4">
                <p className="text-xs font-bold text-[#555] mb-2">Required Columns:</p>
                <table className="ns-table mb-3">
                  <thead>
                    <tr>
                      <th>Column</th>
                      <th>Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['ChargeId', 'CHG-001'],
                      ['CustomerName', 'Acme Corp'],
                      ['Account', 'ACME'],
                      ['Building', 'NY-Building-A'],
                      ['ProjectTask', 'Project Alpha'],
                      ['Amount', '5000.00'],
                    ].map(([col, ex]) => (
                      <tr key={col}>
                        <td className="font-mono font-bold">{col}</td>
                        <td className="text-[#777]">{ex}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs font-bold text-[#555] mb-1">Supported Formats:</p>
                <p className="text-xs text-[#666]">CSV, Excel (.xlsx, .xls)</p>
              </div>
            )}
          </div>

          {/* Process Steps */}
          <div className="ns-portlet">
            <div className="ns-section-header">
              <span className="mr-2 text-[10px]">▼</span>
              How It Works
            </div>
            <div className="p-4">
              <ol className="space-y-2">
                {[
                  'Export charges from NetSuite',
                  'Upload CSV or Excel file above',
                  'System auto-matches charges to PO rules',
                  'Review matched results',
                  'Export action checklist for NS updates',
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
