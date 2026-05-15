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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GRADES_OSNOVNA, GRADES_SREDNJA } from "@/lib/constants";
import { Loader2, User, Award, ShieldCheck, Mail, Calendar, Pencil, Check } from "lucide-react";
import { toast } from "sonner";
import { useUser } from "@clerk/react";
import { format } from "date-fns";
import { hr } from "date-fns/locale";

// ── Avatar config ──────────────────────────────────────────────────────────
// DiceBear v9 — each entry is a unique seed+style combo
const AVATAR_STYLES = [
  // adventurer — colourful cartoon characters, great for students
  { id: "a1", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Mia&backgroundColor=b6e3f4" },
  { id: "a2", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Leo&backgroundColor=ffdfbf" },
  { id: "a3", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Zara&backgroundColor=d1d4f9" },
  { id: "a4", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Kai&backgroundColor=c0aede" },
  { id: "a5", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Nina&backgroundColor=ffd5dc" },
  { id: "a6", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Ivo&backgroundColor=b6e3f4" },
  { id: "a7", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Ana&backgroundColor=ffefd5" },
  { id: "a8", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=Luka&backgroundColor=c9e8d1" },
  // fun-emoji — expressive emoji characters
  { id: "b1", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Scholar&backgroundColor=b6e3f4" },
  { id: "b2", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Wizard&backgroundColor=ffd5dc" },
  { id: "b3", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Rocket&backgroundColor=d1d4f9" },
  { id: "b4", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Star&backgroundColor=ffdfbf" },
  { id: "b5", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Brain&backgroundColor=c9e8d1" },
  { id: "b6", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Robot&backgroundColor=c0aede" },
  { id: "b7", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Fox&backgroundColor=ffefd5" },
  { id: "b8", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=Owl&backgroundColor=b6e3f4" },
  // bottts — cute robot characters
  { id: "c1", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Alpha&backgroundColor=b6e3f4" },
  { id: "c2", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Beta&backgroundColor=ffd5dc" },
  { id: "c3", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Gamma&backgroundColor=d1d4f9" },
  { id: "c4", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Delta&backgroundColor=c9e8d1" },
  { id: "c5", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Epsilon&backgroundColor=ffdfbf" },
  { id: "c6", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Zeta&backgroundColor=c0aede" },
  { id: "c7", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Eta&backgroundColor=ffefd5" },
  { id: "c8", url: "https://api.dicebear.com/9.x/bottts/svg?seed=Theta&backgroundColor=b6e3f4" },
];

const AVATAR_GROUPS = [
  { label: "Likovi", ids: ["a1","a2","a3","a4","a5","a6","a7","a8"] },
  { label: "Emojiji", ids: ["b1","b2","b3","b4","b5","b6","b7","b8"] },
  { label: "Roboti", ids: ["c1","c2","c3","c4","c5","c6","c7","c8"] },
];

// ── Profile form schema ────────────────────────────────────────────────────
const profileSchema = z.object({
  displayName: z.string().min(2, "Ime mora imati barem 2 znaka"),
  schoolType: z.enum(["osnovna", "srednja"], { required_error: "Odaberi tip škole" }),
  grade: z.string().min(1, "Odaberi razred"),
});

// ── Avatar Picker Dialog ───────────────────────────────────────────────────
function AvatarPickerDialog({
  open,
  currentUrl,
  onSelect,
  onClose,
}: {
  open: boolean;
  currentUrl: string | null | undefined;
  onSelect: (url: string) => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<string>(currentUrl || "");
  const [activeGroup, setActiveGroup] = useState(0);
  const updateProfile = useUpdateMyProfile();

  const visibleAvatars = AVATAR_STYLES.filter((a) =>
    AVATAR_GROUPS[activeGroup].ids.includes(a.id)
  );

  const handleSave = () => {
    updateProfile.mutate(
      { data: { avatarUrl: selected } as any },
      {
        onSuccess: () => {
          toast.success("Avatar je uspješno promijenjen!");
          onSelect(selected);
          onClose();
        },
        onError: () => {
          toast.error("Greška pri spremi avatara.");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Odaberi avatar</DialogTitle>
          <DialogDescription>Klikni na lik koji ti se sviđa, a zatim spremi.</DialogDescription>
        </DialogHeader>

        {/* Group tabs */}
        <div className="flex gap-2 mt-1">
          {AVATAR_GROUPS.map((g, i) => (
            <button
              key={g.label}
              onClick={() => setActiveGroup(i)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeGroup === i
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`tab-avatar-group-${i}`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* Avatar grid */}
        <div className="grid grid-cols-4 gap-3 py-2">
          {visibleAvatars.map((avatar) => {
            const isSelected = selected === avatar.url;
            return (
              <button
                key={avatar.id}
                onClick={() => setSelected(avatar.url)}
                data-testid={`avatar-option-${avatar.id}`}
                className={`relative rounded-2xl p-1 transition-all duration-200 border-2 hover:scale-105 group ${
                  isSelected
                    ? "border-primary shadow-lg shadow-primary/25 bg-primary/5 scale-105"
                    : "border-transparent hover:border-primary/30 bg-secondary/40"
                }`}
              >
                <img
                  src={avatar.url}
                  alt="avatar opcija"
                  className="w-full aspect-square rounded-xl"
                  loading="lazy"
                />
                {isSelected && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-sm">
                    <Check size={11} className="text-primary-foreground" strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            className="flex-1"
            onClick={handleSave}
            disabled={updateProfile.isPending || !selected}
            data-testid="button-save-avatar"
          >
            {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Spremi avatar
          </Button>
          <Button variant="outline" onClick={onClose} disabled={updateProfile.isPending}>
            Odustani
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Profile Page ──────────────────────────────────────────────────────
export default function Profile() {
  const { user } = useUser();
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = useGetMyProfile();
  const { data: achievements, isLoading: achievementsLoading } = useListAchievements();
  const updateProfile = useUpdateMyProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  // Determine avatar to show: custom > Clerk > placeholder
  const avatarUrl = profile?.avatarUrl || user?.imageUrl || null;

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: {
      displayName: profile?.displayName || "",
      schoolType: (profile?.schoolType as "osnovna" | "srednja") || "osnovna",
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
        },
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
        {/* ── Left column ── */}
        <div className="md:col-span-1 space-y-6">
          {/* Avatar + identity card */}
          <Card className="overflow-hidden border-border/50 shadow-md">
            <div className="h-28 bg-gradient-to-br from-primary/80 to-purple-600/80 relative" />

            {/* Avatar bubble — positioned half over the banner */}
            <div className="px-6 pb-6">
              <div className="flex items-end justify-between -mt-12 mb-4">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full border-4 border-card bg-secondary flex items-center justify-center overflow-hidden shadow-lg">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User size={40} className="text-muted-foreground" />
                    )}
                  </div>
                  {/* Edit overlay */}
                  <button
                    onClick={() => setAvatarPickerOpen(true)}
                    data-testid="button-edit-avatar"
                    className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all duration-200 cursor-pointer"
                    title="Promijeni avatar"
                  >
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-1.5 shadow">
                      <Pencil size={14} className="text-foreground" />
                    </div>
                  </button>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full text-xs gap-1.5 mb-1"
                  onClick={() => setAvatarPickerOpen(true)}
                  data-testid="button-change-avatar"
                >
                  <Pencil size={12} /> Promijeni lik
                </Button>
              </div>

              <h2 className="text-xl font-bold truncate">{profile?.displayName || user?.firstName || "Učenik"}</h2>
              <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm">
                <Mail size={13} />
                <span className="truncate text-xs">{user?.primaryEmailAddress?.emailAddress}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm">
                <Calendar size={13} />
                <span className="text-xs">
                  Pridružen/a{" "}
                  {profile?.createdAt
                    ? format(new Date(profile.createdAt), "MMMM yyyy.", { locale: hr })
                    : "nedavno"}
                </span>
              </div>

              <div className="mt-4 p-3.5 rounded-xl bg-secondary/50 border border-border flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Trenutni razred</p>
                  <p className="font-semibold text-sm text-foreground mt-0.5">{profile?.grade || "Nije postavljeno"}</p>
                </div>
                <ShieldCheck className="text-primary opacity-50" size={22} />
              </div>
            </div>
          </Card>

          {/* Profile settings form */}
          <Card className="border-border/50 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Postavke Profila</CardTitle>
            </CardHeader>
            <CardContent>
              {!isEditing ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Ime za prikaz</p>
                    <p className="text-sm font-semibold mt-0.5">{profile?.displayName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Tip škole</p>
                    <p className="text-sm font-semibold mt-0.5 capitalize">
                      {profile?.schoolType === "osnovna" ? "Osnovna škola" : "Srednja škola"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Razred</p>
                    <p className="text-sm font-semibold mt-0.5">{profile?.grade}</p>
                  </div>
                  <Button className="w-full mt-4" variant="outline" onClick={() => setIsEditing(true)} data-testid="button-edit-profile">
                    Uredi podatke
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
                          <Select
                            onValueChange={(val) => { field.onChange(val); form.setValue("grade", ""); }}
                            value={field.value}
                          >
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
                                <SelectItem key={grade} value={grade}>{grade}</SelectItem>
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

        {/* ── Right column: Achievements ── */}
        <div className="md:col-span-2">
          <Card className="h-full border-border/50 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="text-primary" size={22} />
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
                      className={`p-4 rounded-2xl border transition-all duration-200 ${
                        achievement.earned
                          ? "bg-card border-primary/30 shadow-sm hover:-translate-y-0.5 hover:shadow-md"
                          : "bg-secondary/30 border-transparent opacity-50 grayscale"
                      }`}
                    >
                      <div className="text-4xl mb-3">{achievement.iconEmoji}</div>
                      <h4 className="font-semibold text-foreground mb-1 leading-tight text-sm">{achievement.titleHr}</h4>
                      <p className="text-xs text-muted-foreground leading-snug">{achievement.descriptionHr}</p>
                      {achievement.earned && achievement.earnedAt && (
                        <div className="mt-3 pt-3 border-t text-[10px] font-semibold text-primary uppercase tracking-wider">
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

      {/* Avatar picker dialog */}
      <AvatarPickerDialog
        open={avatarPickerOpen}
        currentUrl={profile?.avatarUrl}
        onSelect={() => refetchProfile()}
        onClose={() => setAvatarPickerOpen(false)}
      />
    </div>
  );
}
