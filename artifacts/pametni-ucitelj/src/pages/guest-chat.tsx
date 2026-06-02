import { useState, useRef, useEffect, useCallback, useId } from "react";
import { useLocation, useSearch, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Send, ArrowLeft, Bot, User, Loader2,
  ImagePlus, Camera, X,
  BookOpen, FileText, PenLine, BrainCircuit, ClipboardList, Lightbulb, UserPlus,
  Copy, Check,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { MarkdownWithCopy } from "@/components/markdown-with-copy";
import { SpeakButton } from "@/components/speak-button";
import { GRADES_OSNOVNA, GRADES_SREDNJA } from "@/lib/constants";
import { GuestBanner } from "@/components/guest-banner";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Kopiraj odgovor"
      className="mt-1.5 ml-11 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent hover:border-border/50 transition-all duration-150"
    >
      {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
      {copied ? "Kopirano!" : "Kopiraj"}
    </button>
  );
}

const GUEST_SUBJECTS = ["Matematika", "Hrvatski", "Engleski"];

const IMAGE_TYPES = [
  { label: "Bilježnica", icon: PenLine },
  { label: "Udžbenik", icon: BookOpen },
  { label: "Radna bilježnica", icon: FileText },
];

const QUICK_ACTIONS = [
  { label: "Objasni gradivo", icon: Lightbulb, prompt: "Objasni mi ovo gradivo jednostavno i jasno, korak po korak." },
  { label: "Napravi zadatke", icon: ClipboardList, prompt: "Na temelju ovog gradiva napravi 3 zadatka za vježbanje." },
  { label: "Generiraj kviz", icon: BrainCircuit, prompt: "Na temelju ovog gradiva generiraj kviz od 5 pitanja s ponuđenim odgovorima." },
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AttachedImage {
  dataUrl: string;
  label: string;
  name: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function GuestChat() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const initialSubject = params.get("subject") ?? "";

  const [, setLocation] = useLocation();
  const [started, setStarted] = useState(!!initialSubject);
  const [subject, setSubject] = useState(initialSubject);
  const [lesson, setLesson] = useState("");
  const [grade, setGrade] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [attachedImages, setAttachedImages] = useState<AttachedImage[]>([]);
  const [pendingFiles, setPendingFiles] = useState<{ dataUrl: string; name: string }[]>([]);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const galleryInputId = useId();
  const cameraInputId = useId();

  const allGrades = [...GRADES_OSNOVNA, ...GRADES_SREDNJA];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  const processFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const results: { dataUrl: string; name: string }[] = [];
    for (const file of Array.from(files)) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        results.push({ dataUrl, name: file.name });
      } catch (_) {}
    }
    if (results.length === 0) return;
    setPendingFiles(results);
    setShowTypePicker(true);
  };

  const confirmImageType = (label: string) => {
    setAttachedImages((prev) => [
      ...prev,
      ...pendingFiles.map((f) => ({ ...f, label })),
    ]);
    setPendingFiles([]);
    setShowTypePicker(false);
  };

  const removeImage = (idx: number) => {
    setAttachedImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSendMessage = useCallback(async (overrideContent?: string) => {
    const content = overrideContent ?? inputValue;
    if ((!content.trim() && attachedImages.length === 0) || isStreaming) return;

    const messageContent = content.trim() || "Analiziraj ovu sliku i objasni mi gradivo.";
    const imagesToSend = [...attachedImages];

    const userMsg: Message = { role: "user", content: messageContent };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setAttachedImages([]);
    setIsStreaming(true);
    setStreamingText("");

    try {
      const body: {
        subject: string;
        lesson: string;
        grade: string;
        history: Message[];
        message: string;
        images?: string[];
      } = {
        subject,
        lesson,
        grade,
        history: messages,
        message: messageContent,
      };
      if (imagesToSend.length > 0) {
        body.images = imagesToSend.map((img) => img.dataUrl);
      }

      const response = await fetch("/api/openai/guest-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error("Network error");

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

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
                fullText += data.content;
                setStreamingText((prev) => prev + data.content);
              }
            } catch (_) {}
          }
        }
      }

      setMessages((prev) => [...prev, { role: "assistant", content: fullText }]);
    } catch (_) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Došlo je do greške. Pokušaj ponovno." },
      ]);
    } finally {
      setIsStreaming(false);
      setStreamingText("");
    }
  }, [inputValue, attachedImages, isStreaming, messages, subject, lesson, grade]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSendMessage();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSendMessage();
    }
  };

  const canSend = (inputValue.trim().length > 0 || attachedImages.length > 0) && !isStreaming;

  // Setup screen — pick subject/lesson/grade before chatting
  if (!started) {
    return (
      <div className="max-w-lg mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-8">
        <GuestBanner />
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Chat s Učiteljem</h1>
          <p className="text-muted-foreground mt-1">Odaberi predmet i temu za besplatni razgovor.</p>
        </div>
        <Card className="p-6 space-y-5 border-primary/20 shadow-md">
          <div className="space-y-2">
            <Label>Predmet</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger>
                <SelectValue placeholder="Odaberi predmet" />
              </SelectTrigger>
              <SelectContent>
                {GUEST_SUBJECTS.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Razred</Label>
            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger>
                <SelectValue placeholder="Odaberi razred" />
              </SelectTrigger>
              <SelectContent>
                {allGrades.map(g => (
                  <SelectItem key={g} value={g}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Lekcija / Tema</Label>
            <Input
              placeholder="Npr. Pitagorin poučak"
              value={lesson}
              onChange={(e) => setLesson(e.target.value)}
            />
          </div>
          <Button
            className="w-full"
            size="lg"
            disabled={!subject || !grade || !lesson.trim()}
            onClick={() => setStarted(true)}
          >
            Započni razgovor
          </Button>
        </Card>
        <p className="text-center text-sm text-muted-foreground">
          Želiš sačuvati razgovore i pristupiti svim predmetima?{" "}
          <Link href="/sign-up" className="text-primary font-medium hover:underline">
            Registriraj se besplatno
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] md:h-[calc(100vh-80px)] flex flex-col max-w-4xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 pb-4 border-b flex-wrap">
        <Button variant="ghost" size="icon" className="rounded-full flex-shrink-0" onClick={() => {
          if (messages.length > 0) {
            setStarted(false);
            setMessages([]);
          } else {
            setLocation("/dashboard");
          }
        }}>
          <ArrowLeft size={20} />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">{subject}{lesson ? `: ${lesson}` : ""}</h1>
          <div className="flex gap-2 text-sm text-muted-foreground mt-0.5 flex-wrap">
            {grade && <span className="px-2 py-0.5 rounded-md bg-secondary">{grade}</span>}
            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-medium">Gostujući način</span>
          </div>
        </div>
        <Link href="/sign-up">
          <Button size="sm" variant="outline" className="border-primary/30 text-primary hover:bg-primary/5 flex-shrink-0 gap-1.5">
            <UserPlus size={14} />
            Registriraj se
          </Button>
        </Link>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-border/50 shadow-sm">
        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50 dark:bg-slate-950/20"
        >
          {messages.length === 0 && !isStreaming && (
            <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground max-w-sm mx-auto opacity-70 gap-3">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Bot size={32} />
              </div>
              <p>Razgovaraš o temi <strong className="text-foreground">{lesson || subject}</strong>.</p>
              <p className="text-sm">Postavi pitanje ili priloži sliku bilježnice / udžbenika!</p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div className={`flex gap-3 max-w-[88%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-sm"
                }`}>
                  {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`px-4 py-3 rounded-2xl prose prose-sm md:prose-base dark:prose-invert break-words min-w-0 ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-sm shadow-sm prose-invert"
                    : "bg-card border shadow-sm rounded-tl-sm"
                }`}>
                  {msg.role === "user"
                    ? <ReactMarkdown>{msg.content}</ReactMarkdown>
                    : <MarkdownWithCopy content={msg.content} />
                  }
                </div>
              </div>
              {msg.role === "assistant" && (
                <div className="flex items-center gap-1 mt-1 ml-11">
                  <CopyButton text={msg.content} />
                  <SpeakButton text={msg.content} />
                </div>
              )}
            </div>
          ))}

          {(isStreaming || streamingText) && (
            <div className="flex gap-3 max-w-[88%] mr-auto">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-sm">
                <Bot size={16} />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-card border shadow-sm prose prose-sm md:prose-base dark:prose-invert break-words w-full">
                {streamingText ? (
                  <ReactMarkdown>{streamingText}</ReactMarkdown>
                ) : (
                  <div className="flex gap-1 items-center h-6">
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="p-3 md:p-4 bg-card border-t space-y-2">
          {/* Quick actions */}
          {!isStreaming && (
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => void handleSendMessage(action.prompt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border/50 transition-colors"
                >
                  <action.icon size={11} />
                  {action.label}
                </button>
              ))}
            </div>
          )}

          {/* Image type picker */}
          {showTypePicker && (
            <div className="rounded-xl border bg-background p-3 shadow-sm space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Odabrano {pendingFiles.length} {pendingFiles.length === 1 ? "slika" : "slika"} — što si fotografirao?
              </p>
              <div className="flex flex-wrap gap-2">
                {IMAGE_TYPES.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => confirmImageType(t.label)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 transition-colors"
                  >
                    <t.icon size={14} />
                    {t.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => { setPendingFiles([]); setShowTypePicker(false); }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border/50 transition-colors"
                >
                  <X size={14} />
                  Odustani
                </button>
              </div>
            </div>
          )}

          {/* Attached image previews */}
          {attachedImages.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachedImages.map((img, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-xl overflow-hidden border border-border bg-secondary/30 shadow-sm flex-shrink-0"
                  style={{ width: 76, height: 76 }}
                >
                  <img src={img.dataUrl} alt={img.label} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-black/60 px-1 py-0.5">
                    <span className="text-[9px] text-white leading-none truncate block">{img.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Ukloni sliku"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Text input row */}
          <form onSubmit={handleFormSubmit} className="flex gap-2 items-end">
            <input
              id={galleryInputId}
              type="file"
              accept="image/*"
              multiple
              disabled={isStreaming}
              className="sr-only"
              onChange={(e) => { void processFiles(e.target.files); e.target.value = ""; }}
            />
            <label
              htmlFor={isStreaming ? undefined : galleryInputId}
              title="Priloži sliku iz galerije"
              className={`inline-flex items-center justify-center rounded-full flex-shrink-0 h-10 w-10 border border-border/50 transition-colors ${
                isStreaming ? "opacity-40 cursor-not-allowed bg-transparent text-muted-foreground" : "cursor-pointer bg-transparent hover:bg-primary/10 hover:text-primary hover:border-primary/30 text-foreground"
              }`}
            >
              <ImagePlus size={18} />
            </label>

            <input
              id={cameraInputId}
              type="file"
              accept="image/*"
              capture="environment"
              disabled={isStreaming}
              className="sr-only"
              onChange={(e) => { void processFiles(e.target.files); e.target.value = ""; }}
            />
            <label
              htmlFor={isStreaming ? undefined : cameraInputId}
              title="Fotografiraj s kamerom"
              className={`inline-flex items-center justify-center rounded-full flex-shrink-0 h-10 w-10 border border-border/50 transition-colors ${
                isStreaming ? "opacity-40 cursor-not-allowed bg-transparent text-muted-foreground" : "cursor-pointer bg-transparent hover:bg-primary/10 hover:text-primary hover:border-primary/30 text-foreground"
              }`}
            >
              <Camera size={18} />
            </label>

            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                attachedImages.length > 0
                  ? "Što želiš da napravim? (ili pošalji samo sliku)"
                  : "Pitaj me bilo što o ovoj temi…"
              }
              className="flex-1 rounded-2xl px-4 py-2.5 bg-secondary/50 focus-visible:ring-primary resize-none min-h-[44px] max-h-[160px] overflow-y-auto text-sm"
              disabled={isStreaming}
              rows={1}
            />

            <Button
              type="submit"
              size="icon"
              className="rounded-full h-10 w-10 shadow-sm flex-shrink-0"
              disabled={!canSend}
            >
              {isStreaming
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <Send size={18} />
              }
            </Button>
          </form>

          <p className="text-center text-[10px] text-muted-foreground">
            EduMentor može pogriješiti. Razgovori se ne čuvaju u gostujućem načinu.{" "}
            <Link href="/sign-up" className="text-primary hover:underline">Registriraj se</Link> za puni pristup.
          </p>
        </div>
      </Card>
    </div>
  );
}
