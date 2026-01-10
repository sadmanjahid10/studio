"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addProduct, deleteProduct, addCategory, updateBanner, updateProduct } from "@/lib/firebase";

const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  oldPrice: z.coerce.number().positive("Old price must be a positive number").optional(),
  newPrice: z.coerce.number().positive("New price must be a positive number"),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string().url("Must be a valid URL"),
  category: z.string().min(1, "Category is required"),
});

const UpdateProductSchema = ProductSchema.extend({
    id: z.string().min(1, "Product ID is required"),
});


export type State = {
  errors?: {
    [key: string]: string[] | undefined;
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
    oldPrice: formData.get("oldPrice") ? Number(formData.get("oldPrice")) : undefined,
    newPrice: formData.get("newPrice"),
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

export async function updateProductAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = UpdateProductSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    oldPrice: formData.get("oldPrice") ? Number(formData.get("oldPrice")) : undefined,
    newPrice: formData.get("newPrice"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl"),
    category: formData.get("category"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Failed to update product. Please check the fields.",
      success: false,
    };
  }
  
  const { id, ...productData } = validatedFields.data;

  try {
    await updateProduct(id, productData);
  } catch (e) {
    return {
      message: "Database Error: Failed to update product.",
      success: false,
    };
  }

  revalidatePath("/");
  return {
    message: "Product updated successfully!",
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

const CategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
});

export async function addCategoryAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = CategorySchema.safeParse({
    name: formData.get("name"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Failed to add category.",
      success: false,
    };
  }

  try {
    await addCategory({ name: validatedFields.data.name });
  } catch (e) {
    return {
      message: "Database Error: Failed to add category.",
      success: false,
    };
  }

  revalidatePath("/");
  return {
    message: "Category added successfully!",
    success: true,
  };
}


const BannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().min(1, "Subtitle is required"),
  buttonText: z.string().min(1, "Button text is required"),
  imageUrl: z.string().url("Must be a valid image URL"),
});

export async function updateBannerAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = BannerSchema.safeParse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle"),
    buttonText: formData.get("buttonText"),
    imageUrl: formData.get("imageUrl"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Failed to update banner. Please check the fields.",
      success: false,
    };
  }

  try {
    await updateBanner(validatedFields.data);
  } catch (e) {
    return {
      message: "Database Error: Failed to update banner.",
      success: false,
    };
  }

  revalidatePath("/");
  return {
    message: "Banner updated successfully!",
    success: true,
  };
}
