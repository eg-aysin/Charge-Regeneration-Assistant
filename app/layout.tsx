import type { Metadata } from 'next'
import './globals.css'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

export const metadata: Metadata = {
  title: 'PO Matcher - Automated Charge Matching',
  description: 'Reduce manual PO matching from 2-3 hours to under 30 minutes with automated charge processing.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-[#e9ecef]">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            <div className="p-5">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
