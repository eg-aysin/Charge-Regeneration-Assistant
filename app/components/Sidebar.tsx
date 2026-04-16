'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Plus, Minus } from 'lucide-react'

interface NavItem {
  label: string
  href: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

const navSections: NavSection[] = [
  {
    title: 'Quick Links',
    items: [
      { label: 'Dashboard', href: '/' },
      { label: 'Upload Charges', href: '/upload' },
    ],
  },
  {
    title: 'Configuration',
    items: [
      { label: 'PO Mapping Rules', href: '/mapping-rules' },
    ],
  },
  {
    title: 'Results',
    items: [
      { label: 'Match Results', href: '/results' },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [expandedSections, setExpandedSections] = useState<string[]>([
    'Quick Links', 'Configuration', 'Results'
  ])
  const [search, setSearch] = useState('')

  const toggleSection = (title: string) => {
    setExpandedSections(prev =>
      prev.includes(title) ? prev.filter(s => s !== title) : [...prev, title]
    )
  }

  const expandAll = () => setExpandedSections(navSections.map(s => s.title))
  const collapseAll = () => setExpandedSections([])

  const filteredSections = navSections.map(section => ({
    ...section,
    items: section.items.filter(item =>
      !search || item.label.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(section => !search || section.items.length > 0)

  return (
    <aside className="w-52 bg-white border-r border-[#c5ccda] overflow-y-auto flex-shrink-0" style={{ minHeight: 'calc(100vh - 57px)' }}>
      {/* Sidebar Title */}
      <div className="px-3 pt-3 pb-1">
        <h2 className="text-xs font-bold text-[#555] tracking-wide">Home Links</h2>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <input
          type="text"
          placeholder="Find Link..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full px-2 py-1 text-xs border border-[#c5ccda] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#1a6faf] bg-white placeholder-[#aaa]"
        />
      </div>

      {/* Expand / Collapse All */}
      <div className="px-3 pb-2 flex space-x-2">
        <button onClick={expandAll} className="text-[10px] text-[#1a6faf] hover:underline">
          EXPAND ALL
        </button>
        <span className="text-[10px] text-[#aaa]">|</span>
        <button onClick={collapseAll} className="text-[10px] text-[#1a6faf] hover:underline">
          COLLAPSE ALL
        </button>
      </div>

      {/* Navigation Sections */}
      <nav>
        {filteredSections.map((section) => {
          const isExpanded = expandedSections.includes(section.title)
          return (
            <div key={section.title}>
              {/* Section Toggle */}
              <button
                onClick={() => toggleSection(section.title)}
                className="w-full flex items-center px-3 py-1 text-[11px] font-bold text-[#333] hover:bg-[#f0f4f8] transition-colors text-left"
              >
                <span className="mr-1.5 text-[#777] flex-shrink-0">
                  {isExpanded ? (
                    <Minus className="w-3 h-3" />
                  ) : (
                    <Plus className="w-3 h-3" />
                  )}
                </span>
                {section.title}
              </button>

              {/* Items */}
              {isExpanded && (
                <div className="border-b border-[#e8ecef]">
                  {section.items.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href + item.label}
                        href={item.href}
                        className={`flex items-center pl-7 pr-3 py-1 text-[11px] transition-colors ${
                          isActive
                            ? 'bg-[#e8f0fb] text-[#1a6faf] font-medium'
                            : 'text-[#1a6faf] hover:bg-[#f0f4f8] hover:underline'
                        }`}
                      >
                        {isActive && (
                          <span className="mr-1 text-[#1a6faf]">→</span>
                        )}
                        {item.label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
