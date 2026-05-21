import { Link } from "wouter";
import { BrainCircuit, BookOpen, Trophy, Sparkles, ArrowRight, MessageCircle, Zap, Star, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppQRCode } from "@/components/app-qr-code";

export default function LandingPage() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/30 overflow-x-hidden">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 md:px-12 md:py-5 border-b border-border/40 bg-card/60 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/30 ring-4 ring-primary/10">
            <BrainCircuit className="text-white" size={20} />
          </div>
          <span className="font-bold text-lg tracking-tight">Pametni Učitelj</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in">
            <Button variant="ghost" className="hidden md:flex font-medium text-muted-foreground hover:text-foreground">Prijava</Button>
          </Link>
          <Link href="/sign-up">
            <Button className="rounded-full shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 transition-all duration-300 font-semibold">
              Počni besplatno
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">

        {/* ── HERO ── */}
        <section className="relative px-6 pt-20 pb-16 md:pt-28 md:pb-24 max-w-7xl mx-auto">

          {/* Animated blobs */}
          <div className="absolute top-10 left-[10%] w-80 h-80 bg-primary/15 rounded-full blur-[120px] -z-10 animate-blob" />
          <div className="absolute top-20 right-[15%] w-72 h-72 bg-purple-500/15 rounded-full blur-[100px] -z-10 animate-blob animation-delay-2000" />
          <div className="absolute bottom-0 left-[40%] w-96 h-64 bg-blue-400/10 rounded-full blur-[120px] -z-10 animate-blob animation-delay-4000" />

          <div className="grid md:grid-cols-2 gap-12 items-center">

            {/* Left: Text */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6 border border-primary/20">
                <Sparkles size={14} />
                <span>Tvoj osobni AI mentor za školu</span>
              </div>

              <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-5 text-foreground leading-[1.08]">
                Učenje nikad nije bilo{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
                  zabavnije
                </span>{" "}
                i{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
                  lakše
                </span>.
              </h1>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-lg">
                AI platforma prilagođena gradivu hrvatskih osnovnih i srednjih škola.
                Pomaže s domaćom zadaćom, objašnjava teško gradivo i testira znanje.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <Link href="/sign-up">
                  <Button size="lg" className="rounded-full text-base px-7 h-13 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 transition-all duration-300 font-semibold w-full sm:w-auto">
                    Započni avanturu <ArrowRight className="ml-2" size={18} />
                  </Button>
                </Link>
                <Link href="/sign-in">
                  <Button size="lg" variant="outline" className="rounded-full text-base px-7 h-13 bg-card/50 backdrop-blur-sm border-2 hover:-translate-y-0.5 transition-all duration-200 w-full sm:w-auto">
                    Već imaš račun? Prijavi se
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-5 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-green-500" /> Besplatno za učenike</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-green-500" /> Hrvatski kurikulum</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-green-500" /> Bez registracije kartice</span>
              </div>
            </div>

            {/* Right: Animated Chat Demo */}
            <div className="flex justify-center md:justify-end">
              <div className="relative w-full max-w-md">
                {/* Glow behind card */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-600/20 rounded-3xl blur-2xl scale-95 -z-10" />
                {/* Glass card */}
                <div className="backdrop-blur-xl bg-card/70 dark:bg-white/5 border border-border/60 dark:border-white/10 rounded-3xl shadow-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 border-b border-border/40 pb-3 mb-1">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                      <BrainCircuit size={14} className="text-white" />
                    </div>
                    <span className="font-semibold text-sm">AI Učitelj</span>
                    <span className="ml-auto text-xs text-green-500 font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-pulse" />
                      Dostupan
                    </span>
                  </div>

                  {/* Animated messages */}
                  <div className="flex justify-end animate-fade-in-up delay-500">
                    <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm max-w-[85%] shadow-sm">
                      Objasni mi kvadratne jednadžbe 🤔
                    </div>
                  </div>

                  <div className="flex items-end gap-2 animate-fade-in-up delay-1500">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center flex-shrink-0">
                      <BrainCircuit size={12} className="text-white" />
                    </div>
                    <div className="bg-secondary dark:bg-white/8 rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm max-w-[90%]">
                      <span className="font-semibold text-primary">Odlično pitanje!</span> Kvadratna jednadžba ima oblik{" "}
                      <code className="bg-primary/10 text-primary px-1 rounded font-mono text-xs">ax² + bx + c = 0</code>.
                      Rješavamo je formulom diskriminante...
                    </div>
                  </div>

                  <div className="flex items-end gap-2 animate-fade-in-up delay-2500">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center flex-shrink-0">
                      <BrainCircuit size={12} className="text-white" />
                    </div>
                    <div className="bg-secondary dark:bg-white/8 rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm">
                      <code className="font-mono text-primary font-bold">D = b² - 4ac</code>
                      <span className="text-muted-foreground"> — to ti je diskriminanta! 🎯</span>
                    </div>
                  </div>

                  {/* Floating subject pills */}
                  <div className="flex gap-2 flex-wrap pt-1 animate-fade-in-up delay-3500">
                    {["📐 Matematika", "🔬 Fizika", "📖 Hrvatski", "🌍 Engleski"].map((s) => (
                      <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium border border-primary/20">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── STATS BAR ── */}
        <section className="border-y border-border/50 bg-secondary/30 py-6">
          <div className="max-w-4xl mx-auto px-6 grid grid-cols-3 gap-6 text-center">
            {[
              { value: "19", label: "predmeta" },
              { value: "8", label: "razreda (OŠ i SŠ)" },
              { value: "100%", label: "besplatno za učenike" },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">{value}</div>
                <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section className="py-20 px-6 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">Kako funkcionira?</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">Tri koraka do boljeg razumijevanja gradiva.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector line (desktop only) */}
            <div className="hidden md:block absolute top-10 left-[calc(16.67%+1.5rem)] right-[calc(16.67%+1.5rem)] h-0.5 bg-gradient-to-r from-primary/30 via-purple-500/30 to-primary/30" />

            {[
              { n: "1", icon: BrainCircuit, title: "Odaberi predmet i temu", desc: "Odaberi razred, predmet i lekciju iz hrvatskog kurikuluma. AI se automatski prilagođava tvojoj razini.", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
              { n: "2", icon: MessageCircle, title: "Pitaj AI učitelja", desc: "Postavljaj pitanja slobodnim jezikom. AI strpljivo objašnjava, korak po korak, koliko god puta treba.", color: "bg-primary/10 text-primary" },
              { n: "3", icon: Trophy, title: "Provjeri znanje kvizom", desc: "Generiraj personalizirani kviz iz bilo koje teme. Skupljaj XP, osvajaj bedževe i prati napredak.", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
            ].map(({ n, icon: Icon, title, desc, color }) => (
              <div key={n} className="relative flex flex-col items-center text-center p-8 rounded-3xl bg-card border border-border/50 shadow-sm hover:-translate-y-1 hover:shadow-lg hover:border-primary/30 transition-all duration-300 group">
                <div className={`w-16 h-16 rounded-2xl ${color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={28} />
                </div>
                <div className="absolute -top-4 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center shadow-md shadow-primary/30">{n}</div>
                <h3 className="text-lg font-bold mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── WHY DIFFERENT ── */}
        <section className="py-20 px-6 bg-secondary/20 relative overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[120px]" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px]" />
          </div>

          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">Zašto odabrati Pametni Učitelj?</h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">Napravljen za hrvatske učenike. Nije samo još jedna AI aplikacija.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: BookOpen, title: "Hrvatski kurikulum", desc: "Gradivo za OŠ i SŠ, od 5. razreda do mature. Svi predmeti, sve lekcije — po nastavnom planu.", color: "from-blue-500/15 to-blue-600/5 border-blue-200/60 dark:border-blue-800/40 text-blue-600 dark:text-blue-400" },
                { icon: Sparkles, title: "Uvijek strpljiv mentor", desc: "Objašnjava koliko god puta treba, bez osude. Pametan, jasan, prilagođen tvom načinu učenja.", color: "from-primary/15 to-purple-600/5 border-primary/20 text-primary" },
                { icon: Trophy, title: "Gamifikacija i napredak", desc: "Skupljaj postignuća, osvajaj XP, održavaj streak učenja. Učenje postaje igra.", color: "from-orange-500/15 to-orange-600/5 border-orange-200/60 dark:border-orange-800/40 text-orange-600 dark:text-orange-400" },
                { icon: Zap, title: "Instant kvizovi", desc: "AI generira kviz iz bilo koje teme za sekunde. Savršeno za ponavljanje gradiva pred ispit.", color: "from-yellow-500/15 to-yellow-600/5 border-yellow-200/60 dark:border-yellow-800/40 text-yellow-600 dark:text-yellow-400" },
                { icon: Star, title: "Dnevni izazovi", desc: "Svaki dan novi izazov iz različitih predmeta. Drži mozak aktivnim i grade naviku učenja.", color: "from-pink-500/15 to-pink-600/5 border-pink-200/60 dark:border-pink-800/40 text-pink-600 dark:text-pink-400" },
                { icon: MessageCircle, title: "Prirodni razgovor", desc: "Postavljaj pitanja slobodnim jezikom — kao da razgovaraš s prijateljem koji zna sve odgovore.", color: "from-green-500/15 to-green-600/5 border-green-200/60 dark:border-green-800/40 text-green-600 dark:text-green-400" },
              ].map(({ icon: Icon, title, desc, color }) => (
                <div
                  key={title}
                  className={`p-6 rounded-2xl bg-gradient-to-br ${color} backdrop-blur-sm border hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group`}
                >
                  <div className="mb-4 group-hover:scale-110 transition-transform duration-300 w-fit">
                    <Icon size={26} />
                  </div>
                  <h3 className="font-bold text-base mb-1.5 text-foreground">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA BANNER ── */}
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-purple-600 rounded-3xl opacity-95" />
            <div className="absolute inset-0 rounded-3xl overflow-hidden">
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            </div>
            <div className="relative py-14 px-8 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="text-center md:text-left flex-1">
                <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3 tracking-tight">Spreman/na za učenje?</h2>
                <p className="text-white/80 text-lg mb-8 max-w-md">
                  Pridruži se tisućama učenika koji već koriste Pametni Učitelj. Besplatno, uvijek.
                </p>
                <Link href="/sign-up">
                  <Button
                    size="lg"
                    className="rounded-full px-8 h-13 bg-white text-primary hover:bg-white/90 hover:scale-105 font-bold shadow-xl shadow-black/20 transition-all duration-300 text-base"
                  >
                    Počni odmah — besplatno <ArrowRight className="ml-2" size={18} />
                  </Button>
                </Link>
              </div>

              {/* QR code */}
              <div className="flex-shrink-0 flex flex-col items-center gap-2">
                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                  <AppQRCode size={120} showLabel={false} compact />
                </div>
                <p className="text-white/80 text-xs font-medium tracking-wide uppercase">Skeniraj za pristup</p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-muted-foreground border-t bg-card/50 text-sm">
        <p>© {new Date().getFullYear()} Pametni Učitelj AI. Napravljeno s ❤️ za učenike u Hrvatskoj.</p>
      </footer>
    </div>
  );
}
