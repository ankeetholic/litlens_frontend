"use client";

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { paperService, Paper } from '@/lib/api';
import { UploadCloud, FileText, Trash2 } from 'lucide-react';

export default function PapersPage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPapers = async () => {
    setLoading(true);
    try {
      const data = await paperService.getAll();
      setPapers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPapers();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    let hasError = false;
    
    for (let i = 0; i < files.length; i++) {
      try {
        await paperService.upload(files[i]);
      } catch (err: any) {
        console.error(`Error uploading ${files[i].name}:`, err);
        alert(err.response?.data?.message || `Error uploading ${files[i].name}.`);
        hasError = true;
      }
    }
    
    await loadPapers();
    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this paper?")) return;
    try {
      await paperService.delete(id);
      setPapers(papers.filter(p => p.id !== id));
    } catch (e) {
      alert("Failed to delete paper");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Research Papers</h1>
          <p className="text-slate-500 mt-1">Upload and manage your PDF literature.</p>
        </div>
        
        <input 
          type="file" 
          accept="application/pdf" 
          multiple
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <Button 
          onClick={() => fileInputRef.current?.click()} 
          disabled={uploading}
          className="gap-2"
        >
          <UploadCloud className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload PDF"}
        </Button>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-24 bg-slate-200 rounded-xl w-full"></div>
          <div className="h-24 bg-slate-200 rounded-xl w-full"></div>
        </div>
      ) : papers.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-xl shadow-sm">
          <FileText className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">No papers found</h3>
          <p className="mt-2 text-slate-500">Get started by uploading your first research paper.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {papers.map(paper => (
            <Card key={paper.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <div className="space-y-2 max-w-3xl">
                  <Link href={`/papers/${paper.id}`} className="text-xl font-bold text-slate-900 hover:text-indigo-600 transition-colors">
                    {paper.title || "Untitled Paper"}
                  </Link>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {paper.authors ? `Authors: ${paper.authors}` : paper.abstract || "No abstract extracted."}
                  </p>
                  <div className="flex gap-2 items-center">
                    <Badge variant={paper.processing_status === 'completed' ? 'success' : 'warning'}>
                      {paper.processing_status}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      Uploaded {new Date(paper.uploaded_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                  <Link href={`/papers/${paper.id}`} className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full">Analyze</Button>
                  </Link>
                  <Button variant="danger" className="px-3" onClick={() => handleDelete(paper.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
