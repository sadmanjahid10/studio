
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useActionState, useEffect, useRef, useTransition } from "react";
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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { Category, Product } from "@/lib/types";
import { collection } from "firebase/firestore";


const UpdateProductSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  oldPrice: z.coerce.number().positive("Old price must be a positive number").optional(),
  newPrice: z.coerce.number().positive("New price must be a positive number"),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string().min(1, "Image URL is required"),
  category: z.string().min(1, "Category is required"),
});

interface EditProductFormProps {
    product: Product;
    onFinished: () => void;
}

export default function EditProductForm({ product, onFinished }: EditProductFormProps) {
  const { toast } = useToast();
  const initialState: State = { message: null, errors: {} };
  const [state, dispatch] = useActionState(updateProductAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  
  const firestore = useFirestore();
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

  const handleUrlPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = event.clipboardData.getData('text');
    // Basic correction for common imgBB link issues
    let correctedUrl = pastedText;
    if (correctedUrl.startsWith('://')) {
        correctedUrl = `https${correctedUrl}`;
    }
    if (correctedUrl.includes('i.ibb.co.com')) {
        correctedUrl = correctedUrl.replace('i.ibb.co.com', 'i.ibb.co');
    }
    if (correctedUrl !== pastedText) {
        event.preventDefault();
        form.setValue('imageUrl', correctedUrl, { shouldValidate: true });
    }
  };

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
              <FormLabel>Image URL</FormLabel>
              <div className="flex items-center gap-2">
                <FormControl>
                    <Input placeholder="https://example.com/image.png" {...field} onPaste={handleUrlPaste} />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />


        <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isPending}>
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isPending ? 'Updating...' : 'Update Product'}
        </Button>
      </form>
    </Form>
  );
}
