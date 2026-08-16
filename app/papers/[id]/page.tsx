"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { paperService, researchService, Paper } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Sparkles, FileText, Beaker, Database, Lightbulb } from 'lucide-react';
import Link from 'next/link';

export default function PaperDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [paper, setPaper] = useState<Paper | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await paperService.getOne(Number(id));
        setPaper(data);
      } catch (e) {
        console.error(e);
        router.push('/papers');
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id, router]);

  const handleSummarize = async () => {
    if (!paper) return;
    setSummarizing(true);
    try {
      const res = await researchService.summarize(paper.id);
      setSummary(res.summary);
    } catch (e) {
      alert("Failed to summarize paper.");
    } finally {
      setSummarizing(false);
    }
  };

  if (loading || !paper) {
    return <div className="animate-pulse space-y-4"><div className="h-10 w-1/3 bg-slate-200 rounded"></div><div className="h-40 w-full bg-slate-200 rounded-xl"></div></div>;
  }

  return (
    <div className="space-y-6">
      <Link href="/papers" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Papers
      </Link>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{paper.title || "Untitled Document"}</h1>
          {paper.authors && <p className="text-lg text-slate-600">{paper.authors}</p>}
          <Badge variant={paper.processing_status === 'completed' ? 'success' : 'warning'}>
            Status: {paper.processing_status}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSummarize} disabled={summarizing} className="gap-2">
            <Sparkles className="h-4 w-4" />
            {summarizing ? "Analyzing..." : "Generate AI Summary"}
          </Button>
          <a href={paper.file_url} target="_blank" rel="noreferrer">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" /> View PDF
            </Button>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Abstract</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 leading-relaxed">
                {paper.abstract || "No abstract available."}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {summary ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-amber-500"/> Research Problem
                    </CardTitle>
                  </CardHeader>
                  <CardContent><p className="text-sm text-slate-700">{summary.research_problem}</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Beaker className="h-5 w-5 text-indigo-500"/> Methodology
                    </CardTitle>
                  </CardHeader>
                  <CardContent><p className="text-sm text-slate-700">{summary.methodology}</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Database className="h-5 w-5 text-emerald-500"/> Dataset & Model
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-700"><strong>Dataset:</strong> {summary.dataset}</p>
                    <p className="text-sm text-slate-700 mt-2"><strong>Model:</strong> {summary.model}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-purple-500"/> Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent><p className="text-sm text-slate-700">{summary.results}</p></CardContent>
                </Card>
              </div>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Limitations & Future Work</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-700"><strong>Limitations:</strong> {summary.limitations}</p>
                  <p className="text-sm text-slate-700 mt-2"><strong>Future Work:</strong> {summary.future_work}</p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="h-full min-h-[300px] flex items-center justify-center bg-slate-50 border-dashed">
              <div className="text-center p-6">
                <Sparkles className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-900">AI Analysis Pending</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-2">
                  Click the "Generate AI Summary" button to run a deep RAG extraction on the methodology, datasets, and results of this paper.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
