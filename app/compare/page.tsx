"use client";

import { useEffect, useState } from 'react';
import { paperService, researchService, Paper } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, ArrowRightLeft } from 'lucide-react';

export default function ComparePage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    paperService.getAll().then(setPapers);
  }, []);

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleCompare = async () => {
    if (selectedIds.length < 2) return;
    setLoading(true);
    try {
      const res = await researchService.compare(selectedIds);
      setComparison(res.comparison.comparisons);
    } catch (e) {
      alert("Comparison failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Compare Papers</h1>
        <p className="text-slate-500 mt-1">Select at least two papers to generate a structured comparison matrix.</p>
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
        onClick={handleCompare} 
        disabled={selectedIds.length < 2 || loading}
        className="gap-2"
      >
        <ArrowRightLeft className="h-4 w-4" />
        {loading ? "Analyzing..." : `Compare ${selectedIds.length} Papers`}
      </Button>

      {comparison && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-slate-900">Paper</th>
                  <th className="px-6 py-4 font-semibold">Dataset</th>
                  <th className="px-6 py-4 font-semibold">Model</th>
                  <th className="px-6 py-4 font-semibold">Metrics</th>
                  <th className="px-6 py-4 font-semibold">Main Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {comparison.map((item: any, idx: number) => (
                  <tr key={idx} className="bg-white hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 w-1/5">{item.paper_title}</td>
                    <td className="px-6 py-4 w-1/5">{item.dataset}</td>
                    <td className="px-6 py-4 w-1/5">{item.model}</td>
                    <td className="px-6 py-4 w-1/5">{item.metrics}</td>
                    <td className="px-6 py-4 w-1/5">{item.main_result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
