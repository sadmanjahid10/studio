"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addProduct, deleteProduct } from "@/lib/firebase";

const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().positive("Price must be a positive number"),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string().url("Must be a valid URL"),
  category: z.enum(["Gadgets", "Vape", "Electronics", "Accessories"], {
    errorMap: () => ({ message: "Category is required" }),
  }),
});

export type State = {
  errors?: {
    name?: string[];
    price?: string[];
    description?: string[];
    imageUrl?: string[];
    category?: string[];
  };
  message?: string | null;
  success?: boolean;
};

export async function addProductAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = ProductSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
    category: formData.get("category"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Failed to add product. Please check the fields.",
      success: false,
    };
  }

  try {
    await addProduct(validatedFields.data);
  } catch (e) {
    return {
      message: "Database Error: Failed to add product.",
      success: false,
    };
  }

  revalidatePath("/");
  return {
    message: "Product added successfully!",
    success: true,
  };
}

export async function deleteProductAction(formData: FormData) {
  const id = formData.get("id") as string;
  if (!id) {
    // In a real app you would handle this error more gracefully
    throw new Error("Product ID not found");
  }

  try {
    await deleteProduct(id);
    revalidatePath("/");
  } catch (e) {
    // In a real app you would handle this error more gracefully
    console.error(e);
  }
}
