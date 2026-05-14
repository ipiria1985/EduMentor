import { useEffect, useState } from "react";
import { Link } from "wouter";
import { BrainCircuit, BookOpen, Trophy, Sparkles, ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/30">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 md:px-12 md:py-6 border-b border-border/40 bg-card/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
            <BrainCircuit className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight">Pametni Učitelj</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in">
            <Button variant="ghost" className="hidden md:flex font-medium">Prijava</Button>
          </Link>
          <Link href="/sign-up">
            <Button className="rounded-full shadow-md shadow-primary/20 transition-transform hover:-translate-y-0.5">
              Počni učiti besplatno
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 md:py-32 text-center relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] -z-10" />

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-8 border border-border/50">
          <Sparkles size={16} className="text-primary" />
          <span>Tvoj osobni AI mentor za školu</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl mb-6 text-foreground leading-[1.1]">
          Učenje nikad nije bilo <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">zabavnije</span> i <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">lakše</span>.
        </h1>
        
        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mb-12 leading-relaxed">
          Pametni Učitelj je AI platforma prilagođena gradivu hrvatskih osnovnih i srednjih škola. 
          Pomaže ti s domaćom zadaćom, objašnjava teško gradivo i testira tvoje znanje.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/sign-up" className="w-full sm:w-auto">
            <Button size="lg" className="w-full rounded-full text-lg px-8 h-14 shadow-lg shadow-primary/25 hover:-translate-y-1 transition-all">
              Započni avanturu <ArrowRight className="ml-2" />
            </Button>
          </Link>
          <Link href="/sign-in" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full rounded-full text-lg px-8 h-14 bg-card/50 backdrop-blur-sm border-2">
              Već imaš račun? Prijavi se
            </Button>
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mt-32 px-4 w-full">
          <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-6">
              <MessageCircle size={28} />
            </div>
            <h3 className="text-xl font-bold mb-3">Pametni Chat</h3>
            <p className="text-muted-foreground">Pitaj bilo što. Naš AI učitelj strpljivo i jasno objašnjava gradivo, korak po korak, sve dok ne shvatiš.</p>
          </div>
          
          <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-6">
              <BookOpen size={28} />
            </div>
            <h3 className="text-xl font-bold mb-3">Generirani Kvizovi</h3>
            <p className="text-muted-foreground">Spremi se za ispit! Generiraj kviz za bilo koju temu ili lekciju i provjeri svoje znanje u sekundi.</p>
          </div>

          <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-6">
              <Trophy size={28} />
            </div>
            <h3 className="text-xl font-bold mb-3">Prati Napredak</h3>
            <p className="text-muted-foreground">Skupljaj postignuća, održavaj svakodnevni niz učenja i gledaj kako ti ocjene rastu.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-muted-foreground border-t bg-card">
        <p>© {new Date().getFullYear()} Pametni Učitelj AI. Napravljeno za učenike u Hrvatskoj.</p>
      </footer>
    </div>
  );
}
