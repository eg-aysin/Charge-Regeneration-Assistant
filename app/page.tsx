'use client'

import Link from 'next/link'

export default function Home() {
  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-[#333]">Home</h1>
        <div className="flex items-center space-x-3">
          <button className="text-xs text-[#1a6faf] hover:underline flex items-center space-x-1">
            <span>Personalize</span>
            <span>▾</span>
          </button>
          <button className="text-xs text-[#1a6faf] hover:underline flex items-center space-x-1">
            <span>Layout</span>
            <span>▾</span>
          </button>
        </div>
      </div>

      {/* Main Grid - two columns like NS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2/3 - Main portlets */}
        <div className="lg:col-span-2 space-y-4">

          {/* Charges Portlet */}
          <div className="ns-portlet">
            <div className="ns-portlet-header">
              <span className="text-xs font-bold text-[#333]">Charges</span>
              <span className="text-[#aaa] text-xs cursor-move">⋮⋮</span>
            </div>
            <div className="p-4">
              <p className="text-xs text-[#666] mb-3">
                Upload NS charges for automatic PO number and project category matching.
              </p>
              <div className="flex items-center space-x-3 mb-3">
                <Link href="/upload" className="ns-btn">
                  Upload Charges
                </Link>
                <Link href="/upload" className="ns-link">
                  View Upload History
                </Link>
              </div>
            </div>
          </div>

          {/* PO Mapping Rules Portlet */}
          <div className="ns-portlet">
            <div className="ns-portlet-header">
              <span className="text-xs font-bold text-[#333]">PO Mapping Rules</span>
              <span className="text-[#aaa] text-xs cursor-move">⋮⋮</span>
            </div>
            <div className="p-4">
              <p className="text-xs text-[#666] mb-3">
                Manage account and building to PO number mapping rules used for automatic matching.
              </p>
              <div className="flex items-center space-x-3 mb-3">
                <Link href="/mapping-rules" className="ns-btn">
                  New Rule
                </Link>
                <Link href="/mapping-rules" className="ns-link">
                  View All Rules
                </Link>
              </div>
            </div>
          </div>

          {/* Match Results Portlet */}
          <div className="ns-portlet">
            <div className="ns-portlet-header">
              <span className="text-xs font-bold text-[#333]">Match Results</span>
              <span className="text-[#aaa] text-xs cursor-move">⋮⋮</span>
            </div>
            <div className="p-4">
              <p className="text-xs text-[#666] mb-3">
                Review matched charges and export action checklists for NetSuite updates.
              </p>
              <div className="flex items-center space-x-3 mb-3">
                <Link href="/results" className="ns-btn">
                  View Results
                </Link>
                <a href="/sample-charges.csv" download className="ns-link">
                  Download Sample CSV
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1/3 - Key Metrics */}
        <div className="space-y-4">
          {/* Key Metrics Portlet */}
          <div className="ns-portlet">
            <div className="ns-portlet-header">
              <span className="text-xs font-bold text-[#333]">Key Metrics</span>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between py-1.5 border-b border-[#e8ecef]">
                <span className="text-xs text-[#666]">Time Savings</span>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#1a6faf]">2-3 hrs → 30 min</div>
                </div>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#e8ecef]">
                <span className="text-xs text-[#666]">Automation Rate</span>
                <div className="text-sm font-bold text-green-700">75–80%</div>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#e8ecef]">
                <span className="text-xs text-[#666]">Processing Speed</span>
                <div className="text-sm font-bold text-[#333]">&lt;1 sec</div>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs text-[#666]">Monthly Savings</span>
                <div className="text-sm font-bold text-[#333]">~2 hrs</div>
              </div>
            </div>
          </div>

          {/* How It Works Portlet */}
          <div className="ns-portlet">
            <div className="ns-portlet-header">
              <span className="text-xs font-bold text-[#333]">How It Works</span>
            </div>
            <div className="p-4">
              <ol className="space-y-2">
                {[
                  'Export charges from NetSuite',
                  'Upload CSV/Excel file',
                  'System auto-matches to PO rules',
                  'Review results & exceptions',
                  'Export action checklist',
                  'Update charges in NetSuite',
                ].map((step, i) => (
                  <li key={i} className="flex items-start space-x-2">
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
