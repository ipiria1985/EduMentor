import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetMyProfile, useUpdateMyProfile, useListAchievements } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GRADES_OSNOVNA, GRADES_SREDNJA } from "@/lib/constants";
import { Loader2, User, Award, ShieldCheck, Mail, Calendar } from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@clerk/react";
import { format } from "date-fns";
import { hr } from "date-fns/locale";

const profileSchema = z.object({
  displayName: z.string().min(2, "Ime mora imati barem 2 znaka"),
  schoolType: z.enum(["osnovna", "srednja"], { required_error: "Odaberi tip škole" }),
  grade: z.string().min(1, "Odaberi razred"),
});

export default function Profile() {
  const { user } = useUser();
  const { data: profile, isLoading: profileLoading } = useGetMyProfile();
  const { data: achievements, isLoading: achievementsLoading } = useListAchievements();
  const updateProfile = useUpdateMyProfile();

  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: {
      displayName: profile?.displayName || "",
      schoolType: profile?.schoolType || "osnovna",
      grade: profile?.grade || "",
    },
  });

  const schoolType = form.watch("schoolType");
  const availableGrades = schoolType === "osnovna" ? GRADES_OSNOVNA : GRADES_SREDNJA;

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    updateProfile.mutate(
      { data: values },
      {
        onSuccess: () => {
          toast.success("Profil je uspješno ažuriran!");
          setIsEditing(false);
        },
        onError: () => {
          toast.error("Došlo je do greške pri ažuriranju profila.");
        }
      }
    );
  };

  if (profileLoading || achievementsLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Tvoj Profil</h1>
        <p className="text-muted-foreground mt-1">Upravljaj svojim postavkama i pregledaj osvojena postignuća.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <Card className="overflow-hidden border-border/50 shadow-md">
            <div className="h-32 bg-gradient-to-br from-primary/80 to-purple-600/80 relative">
              <div className="absolute -bottom-12 left-6">
                <div className="w-24 h-24 rounded-full border-4 border-card bg-secondary flex items-center justify-center overflow-hidden bg-white shadow-sm">
                  {user?.imageUrl ? (
                    <img src={user.imageUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User size={40} className="text-muted-foreground" />
                  )}
                </div>
              </div>
            </div>
            <CardContent className="pt-16 pb-6 px-6">
              <h2 className="text-2xl font-bold truncate">{profile?.displayName || user?.firstName || "Učenik"}</h2>
              <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm">
                <Mail size={14} />
                <span className="truncate">{user?.primaryEmailAddress?.emailAddress}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm">
                <Calendar size={14} />
                <span>Pridružen/a {profile?.createdAt ? format(new Date(profile.createdAt), "MMMM yyyy.", { locale: hr }) : "nedavno"}</span>
              </div>
              
              <div className="mt-6 p-4 rounded-xl bg-secondary/50 border border-border flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase">Trenutni razred</p>
                  <p className="font-semibold text-foreground">{profile?.grade || "Nije postavljeno"}</p>
                </div>
                <ShieldCheck className="text-primary opacity-50" size={24} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-md">
            <CardHeader>
              <CardTitle>Postavke Profila</CardTitle>
            </CardHeader>
            <CardContent>
              {!isEditing ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Ime za prikaz</p>
                    <p className="text-base font-medium">{profile?.displayName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Tip škole</p>
                    <p className="text-base font-medium capitalize">{profile?.schoolType}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Razred</p>
                    <p className="text-base font-medium">{profile?.grade}</p>
                  </div>
                  <Button className="w-full mt-4" variant="outline" onClick={() => setIsEditing(true)}>
                    Uredi profil
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="displayName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ime ili nadimak</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-edit-display-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="schoolType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tip škole</FormLabel>
                          <Select onValueChange={(val) => { field.onChange(val); form.setValue("grade", ""); }} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-edit-school-type">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="osnovna">Osnovna škola</SelectItem>
                              <SelectItem value="srednja">Srednja škola</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="grade"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Razred</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-edit-grade" disabled={!schoolType}>
                                <SelectValue placeholder="Odaberi razred" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {availableGrades.map((grade) => (
                                <SelectItem key={grade} value={grade}>
                                  {grade}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex gap-2 pt-2">
                      <Button type="submit" className="flex-1" disabled={updateProfile.isPending} data-testid="button-save-edit-profile">
                        {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Spremi
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={updateProfile.isPending}>
                        Odustani
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="h-full border-border/50 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="text-primary" size={24} />
                Moja Postignuća
              </CardTitle>
              <CardDescription>Značke i nagrade koje si osvojio/la redovitim učenjem.</CardDescription>
            </CardHeader>
            <CardContent>
              {achievements && achievements.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {achievements.map((achievement) => (
                    <div 
                      key={achievement.id} 
                      className={`p-4 rounded-2xl border transition-all ${
                        achievement.earned 
                          ? "bg-card border-primary/30 shadow-sm hover:shadow-md" 
                          : "bg-secondary/30 border-transparent opacity-60 grayscale hover:grayscale-0 transition-all"
                      }`}
                    >
                      <div className="text-4xl mb-3">{achievement.iconEmoji}</div>
                      <h4 className="font-semibold text-foreground mb-1 leading-tight">{achievement.titleHr}</h4>
                      <p className="text-xs text-muted-foreground leading-snug">{achievement.descriptionHr}</p>
                      
                      {achievement.earned && achievement.earnedAt && (
                        <div className="mt-3 pt-3 border-t text-[10px] font-medium text-primary uppercase tracking-wider">
                          Osvojeno {format(new Date(achievement.earnedAt), "dd.MM.yyyy.")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
                  Još nemaš postignuća. Započni učenje da osvojiš prve značke!
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
