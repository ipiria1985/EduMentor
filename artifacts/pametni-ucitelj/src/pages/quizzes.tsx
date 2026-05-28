import { useState } from "react";
import { useGetMyProfile, useListQuizzes, useCreateQuizAttempt, useCreateOpenaiConversation, useRecordProgress } from "@workspace/api-client-react";
import { useGuest } from "@/lib/guest-context";
import { GuestLockedOverlay } from "@/components/guest-banner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { BrainCircuit, Loader2, Play, CheckCircle2, XCircle, RefreshCcw, ArrowRight } from "lucide-react";
import { SUBJECTS } from "@/lib/constants";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

type QuizQuestion = {
  question: string;
  options: string[];
  correctAnswer: number; // index
};

export default function Quizzes() {
  const { isGuest } = useGuest();
  const { data: profile } = useGetMyProfile();
  const { data: pastQuizzes, refetch: refetchQuizzes } = useListQuizzes();
  const createConversation = useCreateOpenaiConversation();
  const createQuizAttempt = useCreateQuizAttempt();
  const recordProgress = useRecordProgress();

  const [subject, setSubject] = useState("");
  const [lesson, setLesson] = useState("");
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const grade = profile?.grade || "";

  if (isGuest) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Kvizovi</h1>
          <p className="text-muted-foreground mt-1">Provjeri znanje generiranim kvizovima.</p>
        </div>
        <GuestLockedOverlay feature="Kvizovi" />
      </div>
    );
  }

  const handleGenerateQuiz = () => {
    if (!subject || !lesson || !grade) {
      toast.error("Molimo odaberite predmet i lekciju.");
      return;
    }

    setIsGenerating(true);
    setQuizQuestions(null);
    setQuizFinished(false);
    setSelectedAnswers({});
    setCurrentQuestionIdx(0);

    const title = `Kviz: ${subject} - ${lesson}`;
    createConversation.mutate(
      { data: { title, subject, lesson, grade } },
      {
        onSuccess: async (newConv) => {
          const prompt = `Generiraj kviz od 5 pitanja s višestrukim izborom o temi: ${lesson}. Predmet: ${subject}. Razred: ${grade}. 
Važno: Vrati SAMO čisti JSON niz objekata bez ikakvog drugog teksta.
Format mora biti točno ovakav:
[
  {
    "question": "Tekst pitanja?",
    "options": ["Odgovor A", "Odgovor B", "Odgovor C", "Odgovor D"],
    "correctAnswer": 0
  }
]
`;
          
          try {
            const response = await fetch(`/api/openai/conversations/${newConv.id}/messages`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ content: prompt }),
            });

            const reader = response.body!.getReader();
            const decoder = new TextDecoder();
            let fullText = "";

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              
              const chunk = decoder.decode(value, { stream: true });
              const lines = chunk.split("\n");
              
              for (const line of lines) {
                if (line.startsWith("data: ")) {
                  try {
                    const data = JSON.parse(line.slice(6));
                    if (data.done) break;
                    if (data.content) {
                      fullText += data.content;
                    }
                  } catch (e) {
                    // skip
                  }
                }
              }
            }

            // extract JSON
            const jsonMatch = fullText.match(/\[.*\]/s);
            if (jsonMatch) {
              const questions = JSON.parse(jsonMatch[0]) as QuizQuestion[];
              setQuizQuestions(questions);
            } else {
              throw new Error("Nije moguće generirati kviz (JSON nije pronađen).");
            }
          } catch (e) {
            toast.error("Došlo je do greške pri generiranju kviza. Pokušaj ponovno.");
            console.error(e);
          } finally {
            setIsGenerating(false);
          }
        },
        onError: () => {
          setIsGenerating(false);
          toast.error("Greška pri stvaranju razgovora za kviz.");
        }
      }
    );
  };

  const handleSelectAnswer = (optIdx: number) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQuestionIdx]: optIdx }));
  };

  const handleNext = () => {
    if (currentQuestionIdx < (quizQuestions?.length || 0) - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    if (!quizQuestions) return;
    
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) correctCount++;
    });

    const score = Math.round((correctCount / quizQuestions.length) * 100);

    createQuizAttempt.mutate(
      {
        data: {
          subject,
          grade,
          lesson,
          totalQuestions: quizQuestions.length,
          correctAnswers: correctCount,
          score
        }
      },
      {
        onSuccess: () => {
          recordProgress.mutate({
            data: {
              subject,
              grade,
              lesson,
              activityType: "quiz",
              score,
              durationMinutes: 5 // mock duration
            }
          });
          refetchQuizzes();
          setQuizFinished(true);
        }
      }
    );
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Kvizovi</h1>
        <p className="text-muted-foreground mt-1">Provjeri svoje znanje brzim kvizovima koje generira AI.</p>
      </div>

      {!quizQuestions && !isGenerating && (
        <Card className="border-primary/20 shadow-md">
          <CardHeader className="bg-primary/5">
            <CardTitle>Generiraj novi kviz</CardTitle>
            <CardDescription>Odaberi predmet i temu, a mi ćemo napraviti kviz samo za tebe.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Predmet</Label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger id="subject" data-testid="select-quiz-subject">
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
                <Label htmlFor="lesson">Tema / Lekcija</Label>
                <Input 
                  id="lesson" 
                  placeholder="Npr. Fotosinteza" 
                  value={lesson}
                  onChange={(e) => setLesson(e.target.value)}
                  data-testid="input-quiz-lesson"
                />
              </div>
            </div>
            <Button 
              className="w-full mt-4" 
              size="lg" 
              onClick={handleGenerateQuiz}
              disabled={!subject || !lesson}
              data-testid="button-generate-quiz"
            >
              <Play className="mr-2 h-5 w-5" /> Generiraj Kviz
            </Button>
          </CardContent>
        </Card>
      )}

      {isGenerating && (
        <Card className="p-12 flex flex-col items-center justify-center text-center space-y-4">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
          <h3 className="text-xl font-medium">Smišljam pitanja...</h3>
          <p className="text-muted-foreground text-sm max-w-md">
            Naš AI učitelj upravo pretražuje svoje znanje o temi "{lesson}" i sastavlja najbolja pitanja za tebe.
          </p>
        </Card>
      )}

      {quizQuestions && !quizFinished && (
        <Card className="border-primary/20 shadow-lg">
          <CardHeader className="border-b bg-secondary/30">
            <div className="flex justify-between items-center">
              <CardTitle>Pitanje {currentQuestionIdx + 1} od {quizQuestions.length}</CardTitle>
              <span className="text-sm font-medium bg-primary/10 text-primary px-3 py-1 rounded-full">
                {subject}
              </span>
            </div>
            <div className="w-full bg-secondary h-2 rounded-full mt-4 overflow-hidden">
              <div 
                className="bg-primary h-full transition-all duration-300" 
                style={{ width: `${((currentQuestionIdx) / quizQuestions.length) * 100}%` }}
              />
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <h2 className="text-xl md:text-2xl font-semibold mb-8 text-foreground leading-tight">
              {quizQuestions[currentQuestionIdx].question}
            </h2>
            
            <div className="space-y-3">
              {quizQuestions[currentQuestionIdx].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectAnswer(idx)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    selectedAnswers[currentQuestionIdx] === idx 
                      ? "border-primary bg-primary/5 shadow-sm" 
                      : "border-border hover:border-primary/40 hover:bg-secondary/50"
                  }`}
                  data-testid={`quiz-option-${idx}`}
                >
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 ${
                    selectedAnswers[currentQuestionIdx] === idx 
                      ? "border-primary bg-primary text-primary-foreground" 
                      : "border-muted-foreground/30"
                  }`}>
                    {selectedAnswers[currentQuestionIdx] === idx && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-base font-medium">{opt}</span>
                </button>
              ))}
            </div>
          </CardContent>
          <CardFooter className="p-6 bg-secondary/20 border-t flex justify-end">
            <Button 
              size="lg" 
              onClick={handleNext}
              disabled={selectedAnswers[currentQuestionIdx] === undefined || createQuizAttempt.isPending}
              data-testid="button-next-question"
            >
              {createQuizAttempt.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {currentQuestionIdx === quizQuestions.length - 1 ? "Završi kviz" : "Sljedeće pitanje"} 
              {!createQuizAttempt.isPending && <ArrowRight className="ml-2 h-5 w-5" />}
            </Button>
          </CardFooter>
        </Card>
      )}

      {quizFinished && quizQuestions && (
        <Card className="text-center overflow-hidden border-primary/20 shadow-xl">
          <div className="bg-primary/10 py-12 px-6">
            <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-primary-foreground mx-auto mb-6 shadow-lg shadow-primary/30">
              <BrainCircuit size={48} />
            </div>
            <h2 className="text-3xl font-bold mb-2">Kviz je završen!</h2>
            <p className="text-lg text-muted-foreground mb-6">Tvoj rezultat za temu "{lesson}"</p>
            
            {(() => {
              let correct = 0;
              quizQuestions.forEach((q, i) => { if (selectedAnswers[i] === q.correctAnswer) correct++; });
              const percentage = Math.round((correct / quizQuestions.length) * 100);
              return (
                <div className="inline-flex items-end gap-2 bg-background px-6 py-4 rounded-2xl shadow-sm border">
                  <span className="text-5xl font-black text-primary">{percentage}%</span>
                  <span className="text-xl text-muted-foreground font-medium mb-1">točno</span>
                </div>
              );
            })()}
          </div>
          
          <CardContent className="p-8 text-left">
            <h3 className="font-semibold text-lg mb-6">Pregled odgovora:</h3>
            <div className="space-y-6">
              {quizQuestions.map((q, idx) => {
                const isCorrect = selectedAnswers[idx] === q.correctAnswer;
                return (
                  <div key={idx} className={`p-5 rounded-xl border ${isCorrect ? 'bg-green-50/50 dark:bg-green-950/10 border-green-200 dark:border-green-900/50' : 'bg-red-50/50 dark:bg-red-950/10 border-red-200 dark:border-red-900/50'}`}>
                    <div className="flex gap-3 mb-3">
                      {isCorrect ? (
                        <CheckCircle2 className="text-green-500 flex-shrink-0 mt-1" size={20} />
                      ) : (
                        <XCircle className="text-red-500 flex-shrink-0 mt-1" size={20} />
                      )}
                      <p className="font-medium">{q.question}</p>
                    </div>
                    <div className="pl-8 space-y-2 text-sm">
                      <p className="text-muted-foreground">Tvoj odgovor: <span className={`font-medium ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400 line-through'}`}>{q.options[selectedAnswers[idx]]}</span></p>
                      {!isCorrect && (
                        <p className="text-muted-foreground">Točan odgovor: <span className="font-medium text-green-600 dark:text-green-400">{q.options[q.correctAnswer]}</span></p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
          <CardFooter className="p-6 bg-secondary/30 border-t justify-center">
            <Button size="lg" onClick={() => { setQuizQuestions(null); setQuizFinished(false); }} data-testid="button-new-quiz">
              <RefreshCcw className="mr-2 h-5 w-5" /> Riješi novi kviz
            </Button>
          </CardFooter>
        </Card>
      )}

      {!isGenerating && !quizQuestions && pastQuizzes && pastQuizzes.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">Tvoji prijašnji kvizovi</h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {pastQuizzes.slice(0, 6).map((quiz) => (
              <Card key={quiz.id} className="bg-card hover:shadow-md transition-shadow border-border/50">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
                      {quiz.subject}
                    </span>
                    <span className={`text-sm font-bold ${quiz.score >= 80 ? 'text-green-600' : quiz.score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {quiz.score}%
                    </span>
                  </div>
                  <h4 className="font-medium line-clamp-2" title={quiz.lesson}>{quiz.lesson}</h4>
                  <p className="text-xs text-muted-foreground mt-3">
                    {quiz.correctAnswers}/{quiz.totalQuestions} točnih
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
