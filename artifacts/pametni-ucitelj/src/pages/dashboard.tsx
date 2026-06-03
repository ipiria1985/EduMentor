import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetProgressStats, useGetStreak, useGetRecentActivity, useGetDailyChallenge, useCompleteDailyChallenge, useGetMyProfile } from "@workspace/api-client-react";
import { BookOpen, Flame, Target, Trophy, ArrowRight, BrainCircuit, Loader2, MessageCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { AppQRCode } from "@/components/app-qr-code";
import { GuestBanner } from "@/components/guest-banner";
import { useGuest } from "@/lib/guest-context";

export default function Dashboard() {
  const { isGuest } = useGuest();
  const { data: profile } = useGetMyProfile();
  const { data: stats, isLoading: statsLoading } = useGetProgressStats();
  const { data: streak, isLoading: streakLoading } = useGetStreak();
  const { data: recent, isLoading: recentLoading } = useGetRecentActivity();
  const { data: daily, isLoading: dailyLoading, refetch: refetchDaily } = useGetDailyChallenge();
  const completeDaily = useCompleteDailyChallenge();

  const greeting = isGuest
    ? "Dobrodošao/la"
    : profile?.gender === "ženski"
    ? "Dobrodošla"
    : profile?.gender === "muški"
    ? "Dobrodošao"
    : "Dobrodošao/la";
  const firstName = profile?.displayName?.split(" ")[0] ?? "";
  
  const [dailyAnswer, setDailyAnswer] = useState("");

  const handleCompleteDaily = () => {
    if (!dailyAnswer.trim()) {
      toast.error("Molimo upišite odgovor.");
      return;
    }
    completeDaily.mutate({ data: { answer: dailyAnswer } }, {
      onSuccess: () => {
        toast.success("Dnevni zadatak uspješno riješen!");
        refetchDaily();
      },
      onError: () => {
        toast.error("Došlo je do greške. Pokušajte ponovno.");
      }
    });
  };

  const allSubjects = [
    { subject: "Matematika", emoji: "📐", color: "from-blue-500/10 to-blue-600/5 border-blue-200 dark:border-blue-800", guestAllowed: true },
    { subject: "Hrvatski", emoji: "📖", color: "from-red-500/10 to-red-600/5 border-red-200 dark:border-red-800", guestAllowed: true },
    { subject: "Engleski", emoji: "🌍", color: "from-green-500/10 to-green-600/5 border-green-200 dark:border-green-800", guestAllowed: true },
    { subject: "Fizika", emoji: "⚡", color: "from-yellow-500/10 to-yellow-600/5 border-yellow-200 dark:border-yellow-800", guestAllowed: false },
    { subject: "Kemija", emoji: "🔬", color: "from-purple-500/10 to-purple-600/5 border-purple-200 dark:border-purple-800", guestAllowed: false },
    { subject: "Biologija", emoji: "🌱", color: "from-emerald-500/10 to-emerald-600/5 border-emerald-200 dark:border-emerald-800", guestAllowed: false },
  ];

  const QuickSubjectCard = ({ subject, emoji, color, locked }: { subject: string, emoji: string, color: string, locked?: boolean }) => (
    locked ? (
      <Link href="/sign-up">
        <Card className={`relative cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg backdrop-blur-md bg-white/40 dark:bg-black/20 border ${color} opacity-60`}>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full">
            <div className="text-3xl mb-2 grayscale">{emoji}</div>
            <CardTitle className="text-sm font-bold mb-2">{subject}</CardTitle>
            <div className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <Lock size={10} /> Otključaj
            </div>
          </CardContent>
        </Card>
      </Link>
    ) : (
      <Link href={isGuest ? `/guest-chat?subject=${encodeURIComponent(subject)}` : "/chat"}>
        <Card className={`cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg backdrop-blur-md bg-white/40 dark:bg-black/20 border ${color}`}>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center h-full">
            <div className="text-3xl mb-2">{emoji}</div>
            <CardTitle className="text-sm font-bold mb-2">{subject}</CardTitle>
            <div className="text-xs text-primary font-medium flex items-center gap-1">
              Učiti <ArrowRight size={12} />
            </div>
          </CardContent>
        </Card>
      </Link>
    )
  );

  if (!isGuest && (statsLoading || streakLoading || dailyLoading)) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Nadzorna ploča</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="md:col-span-2 h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  const xp = ((stats?.totalSessions || 0) * 50) + ((stats?.quizzesCompleted || 0) * 100);
  const level = Math.floor(xp / 500) + 1;
  const xpInLevel = xp % 500;
  const xpPercentage = (xpInLevel / 500) * 100;

  const today = new Date();
  const days = Array.from({length: 84}, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (83 - i));
    return d.toISOString().split('T')[0];
  });
  
  const activityMap: Record<string, number> = {};
  (stats?.weeklyActivity || []).forEach((w: any) => { activityMap[w.date] = w.count; });
  
  const getColor = (count: number) => {
    if (!count) return 'bg-secondary dark:bg-secondary';
    if (count === 1) return 'bg-primary/30';
    if (count === 2) return 'bg-primary/60';
    return 'bg-primary';
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {isGuest && <GuestBanner />}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {!isGuest && (
            <p className="text-lg font-semibold text-primary mb-0.5">
              {greeting}{firstName ? `, ${firstName}` : ""}! 👋
            </p>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight">Tvoja nadzorna ploča</h1>
          <p className="text-muted-foreground mt-1">Nastavi gdje si stao i ostvari svoje ciljeve.</p>
        </div>
        <div className="flex flex-col gap-2 min-w-[200px]">
          <div className="flex justify-between items-center">
            <span className="bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text font-bold">Razina {level}</span>
            <span className="text-xs text-muted-foreground font-medium">{xpInLevel} / 500 XP do sljedeće razine</span>
          </div>
          <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-purple-600 transition-all duration-1000 ease-out" style={{ width: `${xpPercentage}%` }}></div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <Card className="h-full backdrop-blur-md bg-gradient-to-br from-orange-50/80 to-orange-100/50 dark:from-orange-950/40 dark:to-orange-900/20 border-orange-200 dark:border-orange-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-y-0">
                <p className="text-sm font-medium text-orange-800 dark:text-orange-300">Vatreni niz</p>
                <div className="w-10 h-10 rounded-full bg-orange-200 dark:bg-orange-800/50 flex items-center justify-center text-orange-600 dark:text-orange-400">
                  <Flame size={20} className={streak?.currentStreak && streak.currentStreak > 0 ? "fill-orange-500 text-orange-500 animate-pulse" : ""} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-orange-900 dark:text-orange-100 tabular-nums">{streak?.currentStreak || 0}</span>
                <span className="text-sm text-orange-700 dark:text-orange-400">dana</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <Card className="h-full backdrop-blur-md bg-gradient-to-br from-blue-50/80 to-blue-100/50 dark:from-blue-950/40 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-y-0">
                <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Vrijeme učenja</p>
                <div className="w-10 h-10 rounded-full bg-blue-200 dark:bg-blue-800/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Target size={20} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-blue-900 dark:text-blue-100 tabular-nums">{stats?.totalMinutes || 0}</span>
                <span className="text-sm text-blue-700 dark:text-blue-400">min</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <Card className="h-full backdrop-blur-md bg-gradient-to-br from-green-50/80 to-green-100/50 dark:from-green-950/40 dark:to-green-900/20 border-green-200 dark:border-green-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-y-0">
                <p className="text-sm font-medium text-green-800 dark:text-green-300">Riješeni kvizovi</p>
                <div className="w-10 h-10 rounded-full bg-green-200 dark:bg-green-800/50 flex items-center justify-center text-green-600 dark:text-green-400">
                  <Trophy size={20} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-green-900 dark:text-green-100 tabular-nums">{stats?.quizzesCompleted || 0}</span>
                <span className="text-sm text-green-700 dark:text-green-400">završeno</span>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <Card className="h-full backdrop-blur-md bg-gradient-to-br from-purple-50/80 to-purple-100/50 dark:from-purple-950/40 dark:to-purple-900/20 border-purple-200 dark:border-purple-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-y-0">
                <p className="text-sm font-medium text-purple-800 dark:text-purple-300">Prosječni rezultat</p>
                <div className="w-10 h-10 rounded-full bg-purple-200 dark:bg-purple-800/50 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <BrainCircuit size={20} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-purple-900 dark:text-purple-100 tabular-nums">{Math.round(stats?.avgScore || 0)}</span>
                <span className="text-sm text-purple-700 dark:text-purple-400">%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Activity Heatmap */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Aktivnost u zadnjih 12 tjedana</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto pb-2">
            <div className="flex gap-1 min-w-max">
              {Array.from({ length: 12 }).map((_, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {Array.from({ length: 7 }).map((_, dayIndex) => {
                    const dayOffset = weekIndex * 7 + dayIndex;
                    if (dayOffset >= days.length) return null;
                    const dateStr = days[dayOffset];
                    const count = activityMap[dateStr] || 0;
                    return (
                      <div 
                        key={dateStr} 
                        title={`${dateStr}: ${count} aktivnosti`}
                        className={`w-3 h-3 rounded-sm ${getColor(count)} transition-colors hover:ring-1 hover:ring-primary/50`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Daily Challenge */}
          {daily && (
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 via-purple-500/30 to-primary/30 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-500 animate-pulse"></div>
              <Card className="relative border-2 border-primary/20 shadow-lg overflow-hidden bg-card/90 backdrop-blur-sm">
                <div className="bg-primary/10 p-4 border-b border-primary/10 flex items-center gap-3 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-purple-500/20 to-primary/20 animate-pulse"></div>
                  <div className="p-2 bg-primary rounded-lg text-primary-foreground shadow-sm relative z-10">
                    <BrainCircuit size={20} />
                  </div>
                  <div className="relative z-10">
                    <h2 className="font-bold text-lg">Dnevni izazov</h2>
                    <p className="text-sm text-muted-foreground">{daily.subject} • {daily.grade}</p>
                  </div>
                </div>
                <CardContent className="p-6 relative z-10">
                  <p className="text-lg font-medium mb-4">{daily.questionHr}</p>
                  
                  {daily.completed ? (
                    <div className="bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 p-4 rounded-xl flex items-center gap-3 border border-green-200 dark:border-green-800">
                      <div className="bg-green-200 dark:bg-green-900/50 p-1.5 rounded-full">
                        <Target size={18} />
                      </div>
                      <span className="font-medium">Izazov je uspješno riješen! Vidimo se sutra.</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Textarea 
                        placeholder="Tvoj odgovor..." 
                        className="min-h-[100px] resize-none focus-visible:ring-primary/50"
                        value={dailyAnswer}
                        onChange={(e) => setDailyAnswer(e.target.value)}
                        data-testid="input-daily-answer"
                      />
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <p className="text-sm text-muted-foreground italic flex-1">
                          Savjet: {daily.hintHr}
                        </p>
                        <Button 
                          onClick={handleCompleteDaily} 
                          disabled={completeDaily.isPending}
                          data-testid="button-submit-daily"
                          className="shadow-md shadow-primary/20 hover:scale-105 transition-transform"
                        >
                          {completeDaily.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Pošalji odgovor
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Quick Start */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Brzi početak učenja</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {allSubjects.map((sub, idx) => (
                <QuickSubjectCard key={idx} {...sub} locked={isGuest && !sub.guestAllowed} />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar / Recent Activity */}
        <div className="space-y-6">
          {/* QR Code Card */}
          <Card className="backdrop-blur-sm bg-gradient-to-br from-primary/5 to-purple-600/5 border border-primary/20 shadow-sm">
            <CardContent className="p-5 flex flex-col items-center gap-1">
              <p className="text-sm font-semibold text-foreground mb-1">📱 Podijeli aplikaciju</p>
              <AppQRCode size={130} showLabel={true} compact={false} />
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-card/80 border border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen size={20} className="text-primary" />
                Nedavne aktivnosti
              </CardTitle>
              <CardDescription>Tvoje posljednje lekcije</CardDescription>
            </CardHeader>
            <CardContent>
              {Array.isArray(recent) && recent.length > 0 ? (
                <div className="space-y-4">
                  {recent.map((activity: any) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-secondary transition-colors border border-transparent hover:border-border/50 group">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                        {activity.activityType === 'quiz' ? <Trophy size={18} className="text-primary" /> : <MessageCircle size={18} className="text-primary" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{activity.lesson}</p>
                        <p className="text-xs text-muted-foreground truncate">{activity.subject} • {activity.activityType === 'quiz' ? 'Kviz' : 'Chat'}</p>
                      </div>
                      {activity.score !== null && (
                        <div className="text-sm font-bold text-primary tabular-nums bg-primary/10 px-2 py-1 rounded-md">
                          {activity.score}%
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nema nedavnih aktivnosti.</p>
                  <Link href="/chat">
                    <Button variant="link" className="mt-2 text-primary hover:text-primary/80">Započni prvu lekciju</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
