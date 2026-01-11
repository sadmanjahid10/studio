
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { updateProductAction, type State } from "@/lib/actions";
import { validateImageUrl } from "@/ai/flows/validate-image-url";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { useCollection, useFirestore, useMemoFirebase, useStorage } from "@/firebase";
import { Category, Product } from "@/lib/types";
import { collection } from "firebase/firestore";
import { uploadFile } from "@/lib/storage";


const UpdateProductSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  oldPrice: z.coerce.number().positive("Old price must be a positive number").optional(),
  newPrice: z.coerce.number().positive("New price must be a positive number"),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string().min(1, "Image is required"),
  category: z.string().min(1, "Category is required"),
});

type ValidationState = 'idle' | 'loading' | 'valid' | 'invalid';

interface EditProductFormProps {
    product: Product;
    onFinished: () => void;
}

export default function EditProductForm({ product, onFinished }: EditProductFormProps) {
  const { toast } = useToast();
  const initialState: State = { message: null, errors: {} };
  const [state, dispatch] = useActionState(updateProductAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [validationState, setValidationState] = useState<ValidationState>('valid');
  const [validationReason, setValidationReason] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const firestore = useFirestore();
  const storage = useStorage();
  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "categories");
  }, [firestore]);
  const { data: categories, isLoading: categoriesLoading } = useCollection<Category>(categoriesQuery);

  const form = useForm<z.infer<typeof UpdateProductSchema>>({
    resolver: zodResolver(UpdateProductSchema),
    defaultValues: {
      id: product.id,
      name: product.name || "",
      oldPrice: product.oldPrice || ("" as any),
      newPrice: product.newPrice || ("" as any),
      description: product.description || "",
      imageUrl: product.imageUrl || "",
      category: product.category || "",
    },
  });
  
  const imageUrlValue = form.watch('imageUrl');

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Success",
        description: state.message,
      });
      onFinished();
    } else if (state.message && !state.success) {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.message,
      });
    }
  }, [state, toast, onFinished]);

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
        const downloadUrl = await uploadFile(storage, file, `products/${product.id}/${Date.now()}_${file.name}`);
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
    // If the imageUrl value changes, and it's not from the initial data load, reset validation.
    if (form.formState.dirtyFields.imageUrl) {
        setValidationState('idle');
    }
  }, [imageUrlValue, form.formState.dirtyFields.imageUrl]);


  return (
    <Form {...form}>
      <form
        ref={formRef}
        action={(formData) => {
          startTransition(() => {
            dispatch(formData);
          });
        }}
        className="space-y-4"
      >
        <input type="hidden" {...form.register("id")} />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Premium Vape Pen" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="oldPrice"
            render={({ field }) => (
              <FormItem className="w-1/2">
                <FormLabel>Old Price</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g. 39.99" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="newPrice"
            render={({ field }) => (
              <FormItem className="w-1/2">
                <FormLabel>New Price</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g. 29.99" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>


        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger disabled={categoriesLoading}>
                    <SelectValue placeholder={categoriesLoading ? "Loading..." : "Select a category"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe the product"
                  className="resize-none"
                  {...field}
                />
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
          {isUploading ? 'Uploading...' : (isPending ? 'Updating...' : 'Update Product')}
        </Button>
      </form>
    </Form>
  );
}
