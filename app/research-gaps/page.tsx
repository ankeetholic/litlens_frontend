"use client";

import { useEffect, useState } from 'react';
import { paperService, researchService, Paper } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, FileSearch } from 'lucide-react';

export default function ResearchGapsPage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [gaps, setGaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    paperService.getAll().then(setPapers);
  }, []);

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleAnalyze = async () => {
    if (selectedIds.length < 2) return;
    setLoading(true);
    try {
      const res = await researchService.getGaps(selectedIds);
      setGaps(res.research_gaps?.potential_gaps || []);
    } catch (e) {
      alert("Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Research Gap Detection</h1>
        <p className="text-slate-500 mt-1">Select multiple papers to identify underexplored areas and synthesize novel research directions.</p>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {papers.map(p => (
          <div 
            key={p.id}
            onClick={() => toggleSelection(p.id)}
            className={`cursor-pointer min-w-[250px] p-4 rounded-xl border transition-all ${
              selectedIds.includes(p.id) 
                ? 'border-indigo-600 bg-indigo-50 shadow-sm' 
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <h3 className="font-semibold text-sm line-clamp-2 text-slate-900">{p.title}</h3>
          </div>
        ))}
      </div>

      <Button 
        onClick={handleAnalyze} 
        disabled={selectedIds.length < 2 || loading}
        className="gap-2"
        variant="secondary"
      >
        <FileSearch className="h-4 w-4" />
        {loading ? "Analyzing Literature..." : `Find Gaps in ${selectedIds.length} Papers`}
      </Button>

      {gaps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gaps.map((gap: any, idx: number) => (
            <Card key={idx} className="border-l-4 border-l-amber-400">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                  {gap.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-700 leading-relaxed">{gap.description}</p>
                
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Why it matters</h4>
                  <p className="text-sm text-slate-800">{gap.why_important}</p>
                </div>
                
                {gap.supporting_citations && gap.supporting_citations.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-xs font-medium text-slate-500 mr-2">Citations:</span>
                    {gap.supporting_citations.map((c: string, i: number) => (
                      <span key={i} className="inline-block bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded mr-1 font-mono">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
