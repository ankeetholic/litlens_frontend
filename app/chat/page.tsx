"use client";

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { chatService, paperService, Paper } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Send, Bot, User, BookOpen, Trash2 } from 'lucide-react';

function ChatContent() {
  const searchParams = useSearchParams();
  const initConvId = searchParams.get('id');
  
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [activeCitation, setActiveCitation] = useState<any>(null);
  
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedPaperIds, setSelectedPaperIds] = useState<number[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
    loadPapers();
  }, []);

  useEffect(() => {
    if (initConvId && conversations.length > 0) {
      const conv = conversations.find(c => c.id.toString() === initConvId);
      if (conv) loadConversation(conv.id);
    }
  }, [initConvId, conversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages]);

  const loadConversations = async () => {
    try {
      const data = await chatService.getConversations();
      setConversations(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadPapers = async () => {
    try {
      const data = await paperService.getAll();
      setPapers(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadConversation = async (id: number) => {
    try {
      const data = await chatService.getConversation(id);
      setActiveConv(data);
      setActiveCitation(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    setSending(true);
    const tempMsg = message;
    setMessage("");

    // Optimistic UI
    const optimisticConv = {
      ...activeConv,
      messages: [...(activeConv?.messages || []), { id: Date.now(), role: 'user', content: tempMsg, citations: [] }]
    };
    setActiveConv(optimisticConv);

    try {
      const result = await chatService.sendMessage(tempMsg, activeConv?.id, selectedPaperIds);
      setActiveConv(result);
      loadConversations();
    } catch (err) {
      alert("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  // Replace [doc_X] with clickable badges
  const renderMessageContent = (content: string, citations: any[]) => {
    if (!citations || citations.length === 0) return <span>{content}</span>;

    // A simple regex approach to split the content by [doc_X]
    const regex = /(\[doc_\d+\])/g;
    const parts = content.split(regex);

    return (
      <span>
        {parts.map((part, i) => {
          const match = part.match(/\[doc_(\d+)\]/);
          if (match) {
            // Find the citation object that matches this chunk
            // Our backend creates citations in order, but we can't easily map exact X to the DB citation list index unless we do it blindly.
            // For simplicity, we just link it to a citation if it exists.
            const citIndex = parseInt(match[1]) - 1;
            const cit = citations[citIndex] || citations[0];
            
            return (
              <Badge 
                key={i} 
                variant="outline" 
                className="mx-1 cursor-pointer hover:bg-indigo-50 border-indigo-200 text-indigo-700 font-mono text-[10px]"
                onClick={() => setActiveCitation(cit)}
              >
                {part}
              </Badge>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </span>
    );
  };

  return (
    <div className="flex h-[calc(100vh-64px)] -mt-8 -mx-4 sm:-mx-6 lg:-mx-8 bg-white overflow-hidden">
      {/* Sidebar - Chat History */}
      <Card className="w-[280px] h-full flex flex-col hidden md:flex shadow-sm">
        <CardHeader className="py-4 border-b bg-slate-50/50">
          <CardTitle className="text-lg">Chat History</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-5 pt-6 space-y-2">
          <Button 
            variant="primary" 
            className="w-full justify-start text-left mb-4 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
            onClick={() => setActiveConv(null)}
          >
            <Bot className="h-4 w-4 mr-2" />
            New Conversation
          </Button>
          
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-4">Recent</div>
          {conversations.map(conv => (
            <div key={conv.id} className="flex group items-center relative rounded-md hover:bg-slate-100">
              <Button
                variant={activeConv?.id === conv.id ? "secondary" : "ghost"}
                className={`w-full justify-start text-left pr-10 rounded-md ${activeConv?.id === conv.id ? "bg-indigo-50 text-indigo-700" : ""}`}
                onClick={() => loadConversation(conv.id)}
              >
                <span className="truncate block w-full">{conv.title}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 h-7 w-7 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all rounded-sm p-0"
                onClick={async (e) => {
                  e.stopPropagation();
                  if (confirm('Are you sure you want to delete this chat?')) {
                    try {
                      await chatService.deleteConversation(conv.id);
                      if (activeConv?.id === conv.id) setActiveConv(null);
                      loadConversations();
                    } catch (err) {}
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          
          <div className="pt-4 border-t mt-6">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Filter by Papers</h4>
            <div className="flex flex-wrap gap-2">
              {papers.map(p => (
                <Badge 
                  key={p.id}
                  variant={selectedPaperIds.includes(p.id) ? "default" : "outline"}
                  className="cursor-pointer hover:opacity-80 transition-colors"
                  onClick={() => {
                    if (selectedPaperIds.includes(p.id)) setSelectedPaperIds(selectedPaperIds.filter(id => id !== p.id));
                    else setSelectedPaperIds([...selectedPaperIds, p.id]);
                  }}
                >
                  {p.title.length > 25 ? p.title.substring(0, 25) + '...' : p.title}
                </Badge>
              ))}
              {papers.length === 0 && <span className="text-xs text-slate-400">No papers uploaded</span>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Chat Area */}
      <div className="flex-1 h-full flex flex-col relative">
        <div className="flex-1 overflow-y-auto pb-32 pt-10">
          {!activeConv || activeConv.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto text-center px-4">
              <div className="bg-slate-100 p-4 rounded-full mb-6">
                <Bot className="h-10 w-10 text-slate-700" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-2">How can I help you today?</h3>
              <p className="text-slate-500">
                I can search your uploaded literature, synthesize results, and provide precise citations.
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full px-4 space-y-6">
              {activeConv.messages.map((msg: any) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="h-8 w-8 rounded-full border border-slate-200 flex items-center justify-center shrink-0 mr-4">
                      <Bot className="h-5 w-5 text-slate-700" />
                    </div>
                  )}
                  <div className={`text-[15px] leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-slate-100 text-slate-900 rounded-3xl px-5 py-2.5 max-w-[70%]' 
                      : 'text-slate-800 max-w-full flex-1'
                  }`}>
                    {msg.role === 'assistant' 
                      ? renderMessageContent(msg.content, msg.citations)
                      : msg.content
                    }
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="h-8 w-8 rounded-full border border-slate-200 flex items-center justify-center shrink-0 mr-4">
                    <Bot className="h-5 w-5 text-slate-700 animate-pulse" />
                  </div>
                  <div className="h-4 w-24 bg-slate-200 rounded animate-pulse mt-2"></div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent pt-10 pb-6 px-4">
          <div className="max-w-3xl mx-auto w-full">
            <form onSubmit={handleSend} className="relative flex items-end w-full">
              <textarea 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                placeholder="Message LitLens..."
                className="w-full bg-slate-100 border-none focus:ring-0 rounded-3xl pl-5 pr-14 py-3.5 max-h-32 min-h-[52px] resize-none outline-none overflow-hidden"
                disabled={sending}
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }}
              />
              <button 
                type="submit" 
                disabled={sending || !message.trim()} 
                className="absolute right-2 bottom-2 flex items-center justify-center rounded-full h-9 w-9 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:opacity-100 transition-colors shadow-sm"
              >
                <Send className="h-[18px] w-[18px] text-white" />
              </button>
            </form>
            <div className="text-center mt-2">
              <span className="text-[11px] text-slate-400">LitLens can make mistakes. Check important info.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Citation Sidebar */}
      {activeCitation && (
        <Card className="w-1/3 h-full flex flex-col hidden lg:flex border-indigo-200 shadow-md">
          <CardHeader className="py-4 border-b bg-indigo-50 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-indigo-900 flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Evidence Source
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setActiveCitation(null)}>✕</Button>
          </CardHeader>
          <CardContent className="p-5 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Paper</h4>
                <p className="text-sm font-medium text-slate-900">{activeCitation.paper_title}</p>
              </div>
              <div className="flex justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Section</h4>
                  <p className="text-sm text-slate-800">{activeCitation.section_title || "N/A"}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Page</h4>
                  <p className="text-sm text-slate-800">{activeCitation.page_number}</p>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Exact Text</h4>
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
                  <p className="text-sm text-amber-900 leading-relaxed font-serif">
                    "...{activeCitation.chunk_content}..."
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex h-[calc(100vh-64px)] items-center justify-center">Loading...</div>}>
      <ChatContent />
    </Suspense>
  );
}
