import { useGetProgressStats, useGetQuizStats } from "@workspace/api-client-react";
import { useGuest } from "@/lib/guest-context";
import { GuestLockedOverlay } from "@/components/guest-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { Clock, Target, Trophy, BrainCircuit, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, parseISO } from "date-fns";
import { hr } from "date-fns/locale";

export default function Progress() {
  const { isGuest } = useGuest();
  const { data: stats, isLoading: statsLoading } = useGetProgressStats();
  const { data: quizStats, isLoading: quizStatsLoading } = useGetQuizStats();

  if (isGuest) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold">Moj Napredak</h1>
          <p className="text-muted-foreground mt-1">Prati statistike svog učenja.</p>
        </div>
        <GuestLockedOverlay feature="Praćenje napretka" />
      </div>
    );
  }

  if (statsLoading || quizStatsLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Moj Napredak</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    );
  }

  // Format weekly activity for chart
  const weeklyData = stats?.weeklyActivity.map(day => ({
    name: format(parseISO(day.date), 'EEEE', { locale: hr }).substring(0, 3),
    aktivnosti: day.count,
    date: format(parseISO(day.date), 'd.M.')
  })) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Tvoj Napredak</h1>
        <p className="text-muted-foreground mt-1">Prati svoje učenje i rezultate na jednom mjestu.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-muted-foreground">Ukupno vremena</p>
              <Clock size={20} className="text-blue-500" />
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold">{stats?.totalMinutes || 0}</span>
              <span className="text-sm text-muted-foreground">min</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-muted-foreground">Završene lekcije</p>
              <Target size={20} className="text-green-500" />
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold">{stats?.totalSessions || 0}</span>
              <span className="text-sm text-muted-foreground">sesija</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-muted-foreground">Najbolji predmet</p>
              <Trophy size={20} className="text-purple-500" />
            </div>
            <div className="mt-4">
              <span className="text-xl font-bold truncate block">{stats?.topSubject || "Nema dovoljno podataka"}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between space-y-0">
              <p className="text-sm font-medium text-muted-foreground">Prosjek kvizova</p>
              <BrainCircuit size={20} className="text-orange-500" />
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold">{Math.round(quizStats?.avgScore || 0)}</span>
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="shadow-md border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="text-primary" size={20} />
              Aktivnost u zadnjih 7 dana
            </CardTitle>
            <CardDescription>Broj odrađenih lekcija i kvizova po danima</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              {weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--secondary))' }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
                      labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                      formatter={(value) => [`${value} aktivnosti`, 'Aktivnost']}
                    />
                    <Bar dataKey="aktivnosti" radius={[4, 4, 0, 0]}>
                      {weeklyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="hsl(var(--primary))" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl">
                  Nema dovoljno podataka za prikaz grafa.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BrainCircuit className="text-primary" size={20} />
              Rezultati po predmetima
            </CardTitle>
            <CardDescription>Uspješnost na kvizovima za pojedine predmete</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 mt-4">
              {quizStats?.subjectBreakdown && quizStats.subjectBreakdown.length > 0 ? (
                quizStats.subjectBreakdown.map((item) => (
                  <div key={item.subject} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{item.subject}</span>
                      <span className="text-sm text-muted-foreground font-medium">{Math.round(item.avgScore)}% ({item.attempts} kviza)</span>
                    </div>
                    <div className="w-full bg-secondary h-2.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${item.avgScore >= 80 ? 'bg-green-500' : item.avgScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${item.avgScore}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
                  Riješi nekoliko kvizova da vidiš svoju statistiku!
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
