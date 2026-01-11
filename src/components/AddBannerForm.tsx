
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { Banner } from "@/lib/types";
import { doc, setDoc } from "firebase/firestore";

const BannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().min(1, "Subtitle is required"),
  buttonText: z.string().min(1, "Button text is required"),
  imageUrl: z.string().min(1, "Image URL is required"),
});

export default function AddBannerForm() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const firestore = useFirestore();
  const bannerDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, "config", "banner");
  }, [firestore]);
  const { data: bannerData } = useDoc<Banner>(bannerDocRef);

  const form = useForm<z.infer<typeof BannerSchema>>({
    resolver: zodResolver(BannerSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      buttonText: "",
      imageUrl: "",
    },
  });

  useEffect(() => {
    if (bannerData) {
      form.reset(bannerData);
    }
  }, [bannerData, form]);

  const onSubmit = (values: z.infer<typeof BannerSchema>) => {
    if (!firestore || !bannerDocRef) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Firestore is not initialized.",
        });
        return;
    }
    startTransition(async () => {
        try {
            await setDoc(bannerDocRef, values, { merge: true });
            toast({
                title: "Success",
                description: "Banner updated successfully!",
            });
        } catch (e: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: `Database Error: Failed to update banner. ${e.message}`,
            });
        }
    });
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Dhaka Window" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="subtitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subtitle</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Your one-stop shop..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="buttonText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Button Text</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Shop Now" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                        <Input placeholder="https://example.com/image.png" {...field} />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isPending ? 'Updating...' : 'Update Banner'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
