import { useState, useRef, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useGetOpenaiConversation, getGetOpenaiConversationQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send, ArrowLeft, Bot, User, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import ReactMarkdown from 'react-markdown';

export default function ActiveChat() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [inputValue, setInputValue] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const conversationId = Number(id);
  
  const { data: conversation, isLoading, refetch } = useGetOpenaiConversation(conversationId, {
    query: {
      queryKey: getGetOpenaiConversationQueryKey(conversationId),
      enabled: !!id && !isNaN(conversationId),
    }
  });

  // Scroll to bottom when messages change or streaming updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation?.messages, streamingText]);

  // Invalid ID
  if (id && isNaN(conversationId)) {
    setLocation("/chat");
    return null;
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;

    const messageContent = inputValue;
    setInputValue("");
    setIsStreaming(true);
    setStreamingText("");

    try {
      const response = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // IMPORTANT: We need credentials to pass the Clerk cookie
        credentials: "include", 
        body: JSON.stringify({ content: messageContent }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) break;
              if (data.content) {
                setStreamingText(prev => prev + data.content);
              }
            } catch (e) {
              console.error("Error parsing SSE data:", e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error streaming message:", error);
    } finally {
      setIsStreaming(false);
      setStreamingText("");
      refetch(); // Refresh to get the finalized message from the DB
    }
  };

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-120px)] flex flex-col max-w-4xl mx-auto">
        <Skeleton className="h-16 w-full mb-4 rounded-xl" />
        <Card className="flex-1 flex flex-col overflow-hidden">
          <CardContent className="flex-1 p-6 space-y-6">
            <Skeleton className="h-20 w-3/4 self-start rounded-2xl rounded-tl-sm" />
            <Skeleton className="h-16 w-1/2 self-end rounded-2xl rounded-tr-sm" />
            <Skeleton className="h-24 w-2/3 self-start rounded-2xl rounded-tl-sm" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh]">
        <h2 className="text-2xl font-bold mb-4">Razgovor nije pronađen</h2>
        <Link href="/chat">
          <Button>Povratak na chatove</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] md:h-[calc(100vh-80px)] flex flex-col max-w-4xl mx-auto animate-in fade-in duration-300">
      <div className="flex items-center gap-4 mb-4 pb-4 border-b">
        <Link href="/chat">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold">{conversation.title}</h1>
          <div className="flex gap-2 text-sm text-muted-foreground mt-0.5">
            <span className="px-2 py-0.5 rounded-md bg-secondary">{conversation.subject}</span>
            <span className="px-2 py-0.5 rounded-md bg-secondary">{conversation.grade}</span>
          </div>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-border/50 shadow-sm">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50 dark:bg-slate-950/20"
        >
          {conversation.messages.length === 0 && !isStreaming && (
            <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground max-w-sm mx-auto opacity-70">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                <Bot size={32} />
              </div>
              <p>Ovo je početak tvog razgovora o temi {conversation.lesson}.</p>
              <p className="mt-2 text-sm">Postavi prvo pitanje!</p>
            </div>
          )}

          {conversation.messages.map((msg, idx) => (
            <div 
              key={msg.id || idx} 
              className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                msg.role === 'user' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-sm'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`px-4 py-3 rounded-2xl prose prose-sm md:prose-base dark:prose-invert break-words ${
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-tr-sm shadow-sm'
                  : 'bg-card border shadow-sm rounded-tl-sm'
              }`}>
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          ))}

          {/* Streaming message indicator */}
          {(isStreaming || streamingText) && (
            <div className="flex gap-3 max-w-[85%] mr-auto">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-sm">
                <Bot size={16} />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-card border shadow-sm prose prose-sm md:prose-base dark:prose-invert break-words w-full">
                {streamingText ? (
                  <ReactMarkdown>{streamingText}</ReactMarkdown>
                ) : (
                  <div className="flex gap-1 items-center h-6">
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-3 md:p-4 bg-card border-t">
          <form onSubmit={handleSendMessage} className="flex gap-2 relative">
            <Input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Pitaj me bilo što o ovoj temi..." 
              className="flex-1 rounded-full pl-4 pr-12 py-6 bg-secondary/50 focus-visible:ring-primary"
              disabled={isStreaming}
              data-testid="input-chat-message"
            />
            <Button 
              type="submit" 
              size="icon" 
              className="absolute right-1.5 top-1.5 h-9 w-9 rounded-full shadow-sm"
              disabled={!inputValue.trim() || isStreaming}
              data-testid="button-send-message"
            >
              {isStreaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send size={18} />}
            </Button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground">Pametni Učitelj može pogriješiti. Provjeri važne informacije.</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
