
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useRef, useState, useTransition } from "react";
import { CheckCircle, CircleDashed, Image as ImageIcon, Loader2, XCircle, Upload } from "lucide-react";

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
import { validateImageUrl } from "@/ai/flows/validate-image-url";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { useDoc, useFirestore, useMemoFirebase, useStorage } from "@/firebase";
import { Banner } from "@/lib/types";
import { doc, setDoc } from "firebase/firestore";
import { uploadFile } from "@/lib/storage";

const BannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().min(1, "Subtitle is required"),
  buttonText: z.string().min(1, "Button text is required"),
  imageUrl: z.string().min(1, "Image is required"),
});

type ValidationState = 'idle' | 'loading' | 'valid' | 'invalid';

export default function AddBannerForm() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [validationState, setValidationState] = useState<ValidationState>('idle');
  const [validationReason, setValidationReason] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const firestore = useFirestore();
  const storage = useStorage();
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
      if (bannerData.imageUrl) {
        setValidationState('valid');
      }
    }
  }, [bannerData, form]);
  
  const imageUrlValue = form.watch('imageUrl');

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

  const handleValidateUrl = async () => {
    const url = form.getValues("imageUrl");
    if (!url || !z.string().url().safeParse(url).success) {
        form.setError("imageUrl", { type: "manual", message: "Please enter a valid URL to check." });
        return;
    }
    setValidationState('loading');
    setValidationReason(null);
    try {
        const result = await validateImageUrl({ imageUrl: url });
        if (result.isValid) {
            setValidationState('valid');
        } else {
            setValidationState('invalid');
            setValidationReason(result.reason || "This image URL is not valid.");
        }
    } catch (error) {
        setValidationState('invalid');
        setValidationReason("An error occurred during validation.");
        console.error(error);
    }
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && storage) {
      setIsUploading(true);
      setValidationState('loading');
      try {
        const downloadUrl = await uploadFile(storage, file, `config/banner/${Date.now()}_${file.name}`);
        form.setValue("imageUrl", downloadUrl, { shouldValidate: true, shouldDirty: true });
        setValidationState('valid');
      } catch (error) {
        console.error("Upload failed", error);
        setValidationState('invalid');
        setValidationReason("Image upload failed.");
        toast({
          variant: "destructive",
          title: "Upload Failed",
          description: "Could not upload the image. Please try again.",
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  useEffect(() => {
    if (form.formState.dirtyFields.imageUrl) {
        setValidationState('idle');
    }
  }, [imageUrlValue, form.formState.dirtyFields.imageUrl]);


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
                  <FormLabel>Image</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                        <Input placeholder="https://... or upload" {...field} readOnly={isUploading} />
                    </FormControl>
                    <Button type="button" variant="outline" size="icon" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                       {isUploading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Upload className="h-4 w-4"/>}
                      <span className="sr-only">Upload Image</span>
                    </Button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileChange}
                      accept="image/*"
                      disabled={isUploading}
                    />
                    { field.value && field.value.startsWith('http') && (
                        <Button type="button" variant="outline" size="icon" onClick={handleValidateUrl} disabled={validationState === 'loading'}>
                            {validationState === 'loading' ? <Loader2 className="h-4 w-4 animate-spin"/> : <ImageIcon className="h-4 w-4"/>}
                            <span className="sr-only">Check Image URL</span>
                        </Button>
                    )}
                  </div>
                  <FormMessage />
                  {validationState !== 'idle' && (
                    <Alert variant={validationState === 'valid' ? 'default' : 'destructive'} className="mt-2">
                        {validationState === 'loading' && <CircleDashed className="h-4 w-4 animate-spin"/>}
                        {validationState === 'valid' && <CheckCircle className="h-4 w-4" />}
                        {validationState === 'invalid' && <XCircle className="h-4 w-4" />}
                        <AlertTitle className="font-semibold">
                            {validationState === 'loading' && 'Validating...'}
                            {validationState === 'valid' && 'Image is valid!'}
                            {validationState === 'invalid' && 'Invalid Image'}
                        </AlertTitle>
                        {validationReason && <AlertDescription>{validationReason}</AlertDescription>}
                    </Alert>
                  )}
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isPending || isUploading}>
              {isPending || isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isUploading ? 'Uploading...' : (isPending ? 'Updating...' : 'Update Banner')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
