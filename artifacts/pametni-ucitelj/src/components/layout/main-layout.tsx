import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { LayoutDashboard, MessageCircle, BrainCircuit, TrendingUp, User as UserIcon, Menu, Sun, Moon, Globe, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useTheme } from "@/components/theme-provider";
import { getAppliedLangCode, resetToDefaultLanguage } from "@/lib/language-codes";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const appliedLang = getAppliedLangCode();
  const isTranslated = appliedLang !== "hr";

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const navItems = [
    { href: "/dashboard", label: "Nadzorna ploča", icon: LayoutDashboard },
    { href: "/chat", label: "Razgovaraj s učiteljem", icon: MessageCircle },
    { href: "/kvizovi", label: "Kvizovi", icon: BrainCircuit },
    { href: "/napredak", label: "Moj napredak", icon: TrendingUp },
    { href: "/profil", label: "Profil", icon: UserIcon },
  ];

  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  const NavLinks = () => (
    <div className="flex flex-col gap-2 w-full">
      {navItems.map((item) => {
        const isActive = location === item.href || location.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href}>
            <div
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer font-medium relative overflow-hidden ${
                isActive
                  ? "bg-gradient-to-r from-primary to-purple-600 text-primary-foreground shadow-md shadow-primary/30 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-white/50 before:shadow-[0_0_12px_rgba(255,255,255,0.8)]"
                  : "text-foreground/70 hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon size={20} className={isActive ? "text-primary-foreground" : "text-primary/70"} />
              <span>{item.label}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );

  const LangBadge = () =>
    isTranslated ? (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center justify-between px-3 py-2 bg-primary/10 border border-primary/20 rounded-xl">
            <div className="flex items-center gap-2 text-primary text-sm font-medium">
              <Globe size={14} />
              <span className="uppercase tracking-wide">{appliedLang}</span>
            </div>
            <button
              onClick={resetToDefaultLanguage}
              className="text-primary/60 hover:text-primary transition-colors"
              aria-label="Vrati na hrvatski"
            >
              <X size={14} />
            </button>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>Stranica je prevedena. Klikni × za povratak na hrvatski.</p>
        </TooltipContent>
      </Tooltip>
    ) : null;

  return (
    <div className="min-h-[100dvh] flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 border-r bg-card h-screen sticky top-0">
        <div className="p-6 flex items-center gap-3 border-b border-border/50">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 ring-4 ring-primary/20 relative">
            <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md -z-10"></div>
            <BrainCircuit className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-primary to-purple-600">
            Pametni Učitelj
          </span>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          <div className="mb-6 px-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Glavni izbornik</p>
            <NavLinks />
          </div>
        </div>

        <div className="p-4 border-t border-border/50 flex flex-col gap-3">
          {isTranslated && (
            <div className="px-1">
              <LangBadge />
            </div>
          )}
          <div className="flex items-center justify-between px-4 py-2 bg-secondary/50 rounded-xl">
            <span className="text-sm font-medium text-muted-foreground">Izgled</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="h-8 w-8 rounded-full"
              data-testid="button-theme-toggle"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
            onClick={() => signOut({ redirectUrl: basePath || "/" })}
            data-testid="button-logout"
          >
            Odjava
          </Button>
        </div>
      </aside>

      {/* Mobile Header + Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b bg-card sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BrainCircuit className="text-white" size={18} />
            </div>
            <span className="font-bold text-lg">Pametni Učitelj</span>
          </div>

          <div className="flex items-center gap-1">
            {isTranslated && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={resetToDefaultLanguage}
                    className="text-primary"
                    aria-label="Vrati na hrvatski"
                  >
                    <Globe size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Preveden na {appliedLang.toUpperCase()} · Klikni za povratak na HR</p>
                </TooltipContent>
              </Tooltip>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </Button>

            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu size={24} />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0 flex flex-col border-r-0">
                <div className="p-6 flex items-center gap-3 border-b">
                  <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center ring-4 ring-primary/20 relative">
                    <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md -z-10"></div>
                    <BrainCircuit className="text-white" size={24} />
                  </div>
                  <span className="font-bold text-xl">Pametni Učitelj</span>
                </div>

                <div className="flex-1 p-4">
                  <NavLinks />
                </div>

                <div className="p-4 border-t flex flex-col gap-3">
                  {isTranslated && <LangBadge />}
                  <Button
                    variant="outline"
                    className="w-full text-destructive"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      signOut({ redirectUrl: basePath || "/" });
                    }}
                  >
                    Odjava
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-6xl mx-auto animate-page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
