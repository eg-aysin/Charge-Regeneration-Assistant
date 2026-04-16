'use client'

import Link from 'next/link'
import { HelpCircle, MessageSquare, ChevronDown, Home } from 'lucide-react'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50">
      {/* Row 1: White top bar — EG logo, Help, Feedback, User */}
      <div className="bg-white border-b border-[#d0d5dd] flex items-center justify-between px-4 py-1">
        {/* Left - EG Logo */}
        <Link href="/">
          <img
            src="/eglogo.png"
            alt="EG Software - Made for you"
            className="h-10 w-auto"
          />
        </Link>

        {/* Right - Help, Feedback, User */}
        <div className="flex items-center space-x-5">
          <button className="flex items-center space-x-1 text-[#444] hover:text-[#1a6faf] transition-colors text-xs">
            <HelpCircle className="w-4 h-4" />
            <span>Help</span>
          </button>
          <button className="flex items-center space-x-1 text-[#444] hover:text-[#1a6faf] transition-colors text-xs">
            <MessageSquare className="w-4 h-4" />
            <span>Feedback</span>
          </button>
          <button className="flex items-center space-x-2 text-[#444] hover:text-[#1a6faf] transition-colors text-xs">
            <div className="w-6 h-6 rounded-full bg-[#607799] flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">A</span>
            </div>
            <div className="text-left leading-tight">
              <div className="text-xs font-medium text-[#222]">aysin Ayush Sinha</div>
              <div className="text-[9px] text-[#888]">EG A/S · PROD · EG · Employee Center</div>
            </div>
            <ChevronDown className="w-3 h-3 text-[#888]" />
          </button>
        </div>
      </div>

      {/* Row 2: #607799 strip with Home button */}
      <div className="bg-[#607799] flex items-center px-2 py-0.5">
        <Link
          href="/"
          className="flex items-center justify-center w-8 h-7 text-white hover:bg-[#526882] rounded transition-colors"
          title="Home"
        >
          <Home className="w-4 h-4" />
        </Link>
      </div>
    </header>
  )
}
