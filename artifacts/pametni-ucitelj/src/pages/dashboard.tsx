import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetProgressStats, useGetStreak, useGetRecentActivity, useGetDailyChallenge, useCompleteDailyChallenge } from "@workspace/api-client-react";
import { BookOpen, Flame, Target, Trophy, ArrowRight, BrainCircuit, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetProgressStats();
  const { data: streak, isLoading: streakLoading } = useGetStreak();
  const { data: recent, isLoading: recentLoading } = useGetRecentActivity();
  const { data: daily, isLoading: dailyLoading, refetch: refetchDaily } = useGetDailyChallenge();
  const completeDaily = useCompleteDailyChallenge();
  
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

  const QuickSubjectCard = ({ subject, color }: { subject: string, color: string }) => (
    <Link href="/chat">
      <Card className={`cursor-pointer transition-all hover:scale-105 hover:shadow-md border-l-4 ${color}`}>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-base">{subject}</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="flex justify-between items-center text-sm text-muted-foreground mt-2">
            <span>Započni lekciju</span>
            <ArrowRight size={16} />
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  if (statsLoading || streakLoading || dailyLoading) {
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

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Tvoja nadzorna ploča</h1>
          <p className="text-muted-foreground mt-1">Nastavi gdje si stao i ostvari svoje ciljeve.</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/20 dark:to-orange-900/10 border-orange-200 dark:border-orange-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-orange-800 dark:text-orange-300">Vatreni niz</p>
              <div className="w-10 h-10 rounded-full bg-orange-200 dark:bg-orange-800/50 flex items-center justify-center text-orange-600 dark:text-orange-400">
                <Flame size={20} className={streak?.currentStreak && streak.currentStreak > 0 ? "fill-orange-500 text-orange-500" : ""} />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-orange-900 dark:text-orange-100">{streak?.currentStreak || 0}</span>
              <span className="text-sm text-orange-700 dark:text-orange-400">dana</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Vrijeme učenja</p>
              <div className="w-10 h-10 rounded-full bg-blue-200 dark:bg-blue-800/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Target size={20} />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-blue-900 dark:text-blue-100">{stats?.totalMinutes || 0}</span>
              <span className="text-sm text-blue-700 dark:text-blue-400">min</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 border-green-200 dark:border-green-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-green-800 dark:text-green-300">Riješeni kvizovi</p>
              <div className="w-10 h-10 rounded-full bg-green-200 dark:bg-green-800/50 flex items-center justify-center text-green-600 dark:text-green-400">
                <Trophy size={20} />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-green-900 dark:text-green-100">{stats?.quizzesCompleted || 0}</span>
              <span className="text-sm text-green-700 dark:text-green-400">završeno</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/20 dark:to-purple-900/10 border-purple-200 dark:border-purple-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-300">Prosječni rezultat</p>
              <div className="w-10 h-10 rounded-full bg-purple-200 dark:bg-purple-800/50 flex items-center justify-center text-purple-600 dark:text-purple-400">
                <BrainCircuit size={20} />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-purple-900 dark:text-purple-100">{Math.round(stats?.avgScore || 0)}</span>
              <span className="text-sm text-purple-700 dark:text-purple-400">%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Daily Challenge */}
          {daily && (
            <Card className="border-2 border-primary/20 shadow-lg shadow-primary/5 overflow-hidden">
              <div className="bg-primary/10 p-4 border-b border-primary/10 flex items-center gap-3">
                <div className="p-2 bg-primary rounded-lg text-primary-foreground shadow-sm">
                  <BrainCircuit size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-lg">Dnevni izazov</h2>
                  <p className="text-sm text-muted-foreground">{daily.subject} • {daily.grade}</p>
                </div>
              </div>
              <CardContent className="p-6">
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
                      className="min-h-[100px] resize-none"
                      value={dailyAnswer}
                      onChange={(e) => setDailyAnswer(e.target.value)}
                      data-testid="input-daily-answer"
                    />
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-muted-foreground italic flex-1">
                        Savjet: {daily.hintHr}
                      </p>
                      <Button 
                        onClick={handleCompleteDaily} 
                        disabled={completeDaily.isPending}
                        data-testid="button-submit-daily"
                      >
                        {completeDaily.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Pošalji odgovor
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Quick Start */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Brzi početak učenja</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <QuickSubjectCard subject="Matematika" color="border-l-blue-500" />
              <QuickSubjectCard subject="Hrvatski" color="border-l-red-500" />
              <QuickSubjectCard subject="Engleski" color="border-l-green-500" />
              <QuickSubjectCard subject="Priroda" color="border-l-emerald-500" />
            </div>
          </div>
        </div>

        {/* Sidebar / Recent Activity */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen size={20} className="text-primary" />
                Nedavne aktivnosti
              </CardTitle>
              <CardDescription>Tvoje posljednje lekcije</CardDescription>
            </CardHeader>
            <CardContent>
              {recent && recent.length > 0 ? (
                <div className="space-y-4">
                  {recent.map((activity: any) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors border border-transparent hover:border-border/50">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        {activity.activityType === 'quiz' ? <Trophy size={18} className="text-primary" /> : <MessageCircle size={18} className="text-primary" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{activity.lesson}</p>
                        <p className="text-xs text-muted-foreground truncate">{activity.subject} • {activity.activityType === 'quiz' ? 'Kviz' : 'Chat'}</p>
                      </div>
                      {activity.score !== null && (
                        <div className="text-sm font-bold text-primary">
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
                    <Button variant="link" className="mt-2 text-primary">Započni prvu lekciju</Button>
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
