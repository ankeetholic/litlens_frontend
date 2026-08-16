import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'
import AuthNav from '@/components/AuthNav'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'LitLens | AI Research Assistant',
  description: 'AI-Powered Research Literature Assistant',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900 min-h-screen flex flex-col`}>
        <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/" className="font-bold text-xl tracking-tight text-indigo-600">
              LitLens
            </Link>
            <div className="flex items-center">
              <nav className="flex gap-6 text-sm font-medium text-slate-600">
                <Link href="/dashboard" className="hover:text-indigo-600 transition-colors">Dashboard</Link>
                <Link href="/papers" className="hover:text-indigo-600 transition-colors">Papers</Link>
                <Link href="/chat" className="hover:text-indigo-600 transition-colors">Chat</Link>
                <Link href="/compare" className="hover:text-indigo-600 transition-colors">Compare</Link>
                <Link href="/research-gaps" className="hover:text-indigo-600 transition-colors">Research Gaps</Link>
              </nav>
              <AuthNav />
            </div>
          </div>
        </header>
        <main className="flex-grow max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          {children}
        </main>
      </body>
    </html>
  )
}
