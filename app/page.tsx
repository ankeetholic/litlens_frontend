import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BookOpen, MessagesSquare, BarChart2 } from 'lucide-react'

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8">
      <div className="space-y-4 max-w-3xl">
        <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          Accelerate your <span className="text-indigo-600">literature review</span> with AI.
        </h1>
        <p className="text-xl text-slate-600 leading-relaxed">
          LitLens is a powerful research assistant that understands your academic papers. 
          Extract methodologies, identify research gaps, and chat with your documents—backed by strict citations.
        </p>
      </div>
      
      <div className="flex gap-4">
        <Link href="/papers">
          <Button size="lg" className="text-base font-semibold">
            Upload Papers
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline" size="lg" className="text-base font-semibold">
            View Dashboard
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-5xl text-left">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-start gap-4">
          <div className="bg-indigo-100 p-3 rounded-lg text-indigo-600">
            <BookOpen size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Deep Extraction</h3>
          <p className="text-slate-600">Automatically parse methodologies, datasets, and metrics from raw PDFs into structured data.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-start gap-4">
          <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
            <MessagesSquare size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Grounded Chat</h3>
          <p className="text-slate-600">Ask complex questions across multiple papers. Every claim is strictly backed by inline citations.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-start gap-4">
          <div className="bg-amber-100 p-3 rounded-lg text-amber-600">
            <BarChart2 size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Gap Detection</h3>
          <p className="text-slate-600">Compare papers side-by-side to uncover underexplored domains and synthesize novel research directions.</p>
        </div>
      </div>
    </div>
  )
}
