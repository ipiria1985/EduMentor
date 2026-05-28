import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListOpenaiConversations, useCreateOpenaiConversation, useGetMyProfile } from "@workspace/api-client-react";
import { useGuest } from "@/lib/guest-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Plus, ArrowRight, Loader2, Clock } from "lucide-react";
import { GRADES_OSNOVNA, GRADES_SREDNJA, SUBJECTS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { hr } from "date-fns/locale";

export default function ChatList() {
  const { isGuest } = useGuest();
  const [, setLocation] = useLocation();
  const { data: profile } = useGetMyProfile();
  const { data: conversations, isLoading } = useListOpenaiConversations();
  const createConversation = useCreateOpenaiConversation();

  const [subject, setSubject] = useState<string>("");
  const [lesson, setLesson] = useState<string>("");
  const [grade, setGrade] = useState<string>("");

  const availableGrades = profile?.schoolType === "srednja" ? GRADES_SREDNJA : GRADES_OSNOVNA;
  
  // Use profile grade as default if available and valid for current school type
  useState(() => {
    if (profile?.grade && !grade) {
      if (availableGrades.includes(profile.grade)) {
        setGrade(profile.grade);
      }
    }
  });

  const handleStartChat = () => {
    if (!subject || !lesson || !grade) return;

    if (isGuest) {
      setLocation(`/guest-chat?subject=${encodeURIComponent(subject)}`);
      return;
    }

    const title = `${subject}: ${lesson}`;
    createConversation.mutate(
      { data: { title, subject, lesson, grade } },
      {
        onSuccess: (newConv) => {
          setLocation(`/chat/${newConv.id}`);
        }
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Chat s Učiteljem</h1>
        <p className="text-muted-foreground mt-1">Započni novi razgovor ili nastavi gdje si stao.</p>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-2">
          <Card className="sticky top-24 border-primary/20 shadow-md">
            <CardHeader className="bg-primary/5 border-b border-primary/10">
              <CardTitle className="flex items-center gap-2">
                <Plus size={20} className="text-primary" />
                Novi razgovor
              </CardTitle>
              <CardDescription>Odaberi temu za novi chat</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="subject">Predmet</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger id="subject" data-testid="select-chat-subject">
                    <SelectValue placeholder="Odaberi predmet" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="grade">Razred</Label>
                <Select value={grade} onValueChange={setGrade}>
                  <SelectTrigger id="grade" data-testid="select-chat-grade">
                    <SelectValue placeholder="Odaberi razred" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableGrades.map(g => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="lesson">Lekcija / Tema</Label>
                <Input 
                  id="lesson" 
                  placeholder="Npr. Pitagorin poučak" 
                  value={lesson}
                  onChange={(e) => setLesson(e.target.value)}
                  data-testid="input-chat-lesson"
                />
              </div>

              <Button 
                className="w-full mt-2" 
                size="lg"
                disabled={!subject || !lesson || !grade || createConversation.isPending}
                onClick={handleStartChat}
                data-testid="button-start-chat"
              >
                {createConversation.isPending ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <MessageSquare className="mr-2 h-5 w-5" />
                )}
                Započni razgovor
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-3 space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Clock size={20} className="text-muted-foreground" />
            Nedavni razgovori
          </h3>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
            </div>
          ) : conversations?.length === 0 ? (
            <Card className="border-dashed bg-secondary/30">
              <CardContent className="p-12 flex flex-col items-center text-center text-muted-foreground">
                <MessageSquare size={48} className="mb-4 opacity-20" />
                <p>Nemaš još nijedan razgovor.</p>
                <p className="text-sm mt-1">Započni novi chat s lijeve strane!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {conversations?.map((conv) => (
                <Link key={conv.id} href={`/chat/${conv.id}`}>
                  <Card className="cursor-pointer transition-all hover:bg-secondary/50 hover:shadow-md border border-border/50 hover:border-primary/30 group">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
                          <MessageSquare size={20} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                            {conv.title}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            {conv.subject && <span className="bg-secondary px-2 py-0.5 rounded-full">{conv.subject}</span>}
                            <span>{format(new Date(conv.createdAt), "dd. MMM yyyy.", { locale: hr })}</span>
                          </div>
                        </div>
                      </div>
                      <ArrowRight size={20} className="text-muted-foreground opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
