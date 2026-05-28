import { Link } from "wouter";
import { Sparkles, ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export function GuestBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 to-purple-500/8 p-4 sm:p-5">
      <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
      <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl" />
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
            <Sparkles size={18} className="text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Koristiš besplatni gostujući način</p>
            <p className="text-sm text-muted-foreground mt-0.5">
              Dostupna su 3 od {" "}
              <span className="font-medium text-foreground">19 predmeta</span>.
              Prijavi se za pristup svim predmetima, kvizovima, praćenju napretka i dnevnim izazovima.
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Link href="/sign-in">
            <Button variant="outline" size="sm" className="rounded-full">
              Prijava
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button size="sm" className="rounded-full shadow-md shadow-primary/20 font-semibold">
              Registriraj se <ArrowRight size={14} className="ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function GuestLockedOverlay({ feature }: { feature: string }) {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-border/50">
      <div className="blur-sm pointer-events-none select-none opacity-40 p-6">
        <div className="h-8 bg-secondary rounded mb-4 w-1/3" />
        <div className="h-4 bg-secondary rounded mb-2 w-full" />
        <div className="h-4 bg-secondary rounded mb-2 w-5/6" />
        <div className="h-4 bg-secondary rounded w-2/3" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
          <Lock size={26} className="text-primary" />
        </div>
        <h3 className="text-lg font-bold mb-1">{feature} zaključan</h3>
        <p className="text-sm text-muted-foreground mb-5 max-w-xs">
          Registriraj se besplatno da bi otključao ovu funkcionalnost i sve ostale.
        </p>
        <div className="flex gap-2">
          <Link href="/sign-in">
            <Button variant="outline" size="sm" className="rounded-full">Prijava</Button>
          </Link>
          <Link href="/sign-up">
            <Button size="sm" className="rounded-full shadow-md shadow-primary/20 font-semibold">
              Registriraj se besplatno <ArrowRight size={14} className="ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
