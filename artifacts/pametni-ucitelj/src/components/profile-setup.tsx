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
import { GRADES_OSNOVNA, GRADES_SREDNJA } from "@/lib/constants";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMyProfileQueryKey } from "@workspace/api-client-react";

const profileSchema = z.object({
  displayName: z.string().min(2, "Ime mora imati barem 2 znaka"),
  schoolType: z.enum(["osnovna", "srednja"], { required_error: "Odaberi tip škole" }),
  grade: z.string().min(1, "Odaberi razred"),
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
      schoolType: profile?.schoolType || "osnovna",
      grade: profile?.grade || "",
    },
  });

  const schoolType = form.watch("schoolType");
  const availableGrades = schoolType === "osnovna" ? GRADES_OSNOVNA : GRADES_SREDNJA;

  // Reset grade when school type changes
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
      { data: values },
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
      <DialogContent className="sm:max-w-[425px] [&>button:last-child]:hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">Dobrodošli u Pametni Učitelj!</DialogTitle>
          <DialogDescription className="text-center">
            Prije nego što počnemo, molimo unesite svoje podatke kako bismo prilagodili gradivo.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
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

            <DialogFooter>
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
