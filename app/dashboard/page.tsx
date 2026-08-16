"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { paperService, chatService, Paper } from '@/lib/api';
import { FileText, MessageSquare, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [papersData, convData] = await Promise.all([
          paperService.getAll(),
          chatService.getConversations()
        ]);
        setPapers(papersData.slice(0, 5)); // Top 5
        setConversations(convData.slice(0, 5)); // Top 5
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-pulse flex gap-2"><div className="w-4 h-4 rounded-full bg-indigo-400"></div><div className="w-4 h-4 rounded-full bg-indigo-400"></div><div className="w-4 h-4 rounded-full bg-indigo-400"></div></div></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Recent Papers */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              Recent Papers
            </CardTitle>
            <Link href="/papers">
              <Button variant="ghost" size="sm" className="gap-1">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col gap-4 mt-4">
            {papers.length === 0 ? (
              <div className="text-slate-500 text-sm italic py-4">No papers uploaded yet.</div>
            ) : (
              papers.map(paper => (
                <div key={paper.id} className="flex flex-col border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                  <Link href={`/papers/${paper.id}`} className="font-medium text-slate-900 hover:text-indigo-600 truncate transition-colors">
                    {paper.title || "Untitled Paper"}
                  </Link>
                  <span className="text-xs text-slate-500 mt-1">
                    Uploaded {new Date(paper.uploaded_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Chats */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xl flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-emerald-600" />
              Recent Chats
            </CardTitle>
            <Link href="/chat">
              <Button variant="ghost" size="sm" className="gap-1">
                New Chat <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col gap-4 mt-4">
            {conversations.length === 0 ? (
              <div className="text-slate-500 text-sm italic py-4">No conversations yet.</div>
            ) : (
              conversations.map(conv => (
                <div key={conv.id} className="flex flex-col border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                  <Link href={`/chat?id=${conv.id}`} className="font-medium text-slate-900 hover:text-emerald-600 truncate transition-colors">
                    {conv.title || "New Conversation"}
                  </Link>
                  <span className="text-xs text-slate-500 mt-1">
                    Updated {new Date(conv.updated_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
