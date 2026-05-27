import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetMyProfile, useUpdateMyProfile } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GRADES_OSNOVNA, GRADES_SREDNJA, LANGUAGES, COUNTRIES } from "@/lib/constants";
import { Loader2, Globe, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMyProfileQueryKey } from "@workspace/api-client-react";

const profileSchema = z.object({
  displayName: z.string().min(2, "Ime mora imati barem 2 znaka"),
  schoolType: z.enum(["osnovna", "srednja"], { required_error: "Odaberi tip škole" }),
  grade: z.string().min(1, "Odaberi razred"),
  language: z.string().optional(),
  country: z.string().optional(),
});

export function ProfileSetupModal() {
  const { data: profile, isLoading, error } = useGetMyProfile();
  const updateProfile = useUpdateMyProfile();
  const queryClient = useQueryClient();

  const isNewUser = error && (error as any).status === 404;
  const needsSetup = isNewUser || (profile && (!profile.grade || !profile.schoolType));

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: profile?.displayName || "",
      schoolType: (profile?.schoolType as "osnovna" | "srednja") || "osnovna",
      grade: profile?.grade || "",
      language: profile?.language || "",
      country: profile?.country || "",
    },
  });

  const schoolType = form.watch("schoolType");
  const availableGrades = schoolType === "osnovna" ? GRADES_OSNOVNA : GRADES_SREDNJA;

  useState(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "schoolType") {
        form.setValue("grade", "");
      }
    });
    return () => subscription.unsubscribe();
  });

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    updateProfile.mutate(
      {
        data: {
          displayName: values.displayName,
          schoolType: values.schoolType,
          grade: values.grade,
          language: values.language || undefined,
          country: values.country || undefined,
        }
      },
      {
        onSuccess: (data) => {
          queryClient.setQueryData(getGetMyProfileQueryKey(), data);
          toast.success("Profil uspješno postavljen! Dobrodošli.");
        },
        onError: () => {
          toast.error("Došlo je do pogreške. Pokušajte ponovno.");
        },
      }
    );
  };

  if (isLoading) return null;

  return (
    <Dialog open={!!needsSetup}>
      <DialogContent className="sm:max-w-[480px] max-h-[90dvh] overflow-y-auto [&>button:last-child]:hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">Dobrodošli u Pametni Učitelj!</DialogTitle>
          <DialogDescription className="text-center">
            Prije nego što počnemo, molimo unesite svoje podatke kako bismo prilagodili gradivo.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-2">
            {/* Name */}
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ime ili nadimak</FormLabel>
                  <FormControl>
                    <Input placeholder="Tvoje ime" {...field} data-testid="input-display-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* School type */}
            <FormField
              control={form.control}
              name="schoolType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tip škole</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-school-type">
                        <SelectValue placeholder="Odaberi tip škole" />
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

            {/* Grade */}
            <FormField
              control={form.control}
              name="grade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Razred</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-grade" disabled={!schoolType}>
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

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center text-xs text-muted-foreground">
                <span className="bg-background px-2">Neobavezno</span>
              </div>
            </div>

            {/* Language */}
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1.5">
                    <Globe size={13} /> Jezik
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl>
                      <SelectTrigger data-testid="select-language">
                        <SelectValue placeholder="Odaberi jezik (neobavezno)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {LANGUAGES.map((lang) => (
                        <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Country */}
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1.5">
                    <MapPin size={13} /> Država
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl>
                      <SelectTrigger data-testid="select-country">
                        <SelectValue placeholder="Odaberi državu (neobavezno)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button type="submit" className="w-full" disabled={updateProfile.isPending} data-testid="button-save-profile">
                {updateProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Završi postavljanje
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
