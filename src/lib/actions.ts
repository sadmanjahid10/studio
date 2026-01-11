
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { initializeFirebase } from "@/lib/firebase-admin";
import { addDoc, updateDoc } from "firebase/firestore";

const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  oldPrice: z.any().optional(),
  newPrice: z.any(),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string().min(1, "Image URL is required"),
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
    oldPrice: formData.get("oldPrice"),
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
  
  const productData = {
    ...validatedFields.data,
    oldPrice: validatedFields.data.oldPrice ? parseFloat(validatedFields.data.oldPrice) : undefined,
    newPrice: parseFloat(validatedFields.data.newPrice),
    createdAt: serverTimestamp(),
  };

  try {
    const { firestore } = await initializeFirebase();
    const productsCollection = collection(firestore, "products");
    await addDoc(productsCollection, productData);
  } catch (e: any) {
    return {
      message: `Database Error: Failed to add product. ${e.message}`,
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
    oldPrice: formData.get("oldPrice"),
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
  
  const finalProductData = {
    ...productData,
    oldPrice: productData.oldPrice ? parseFloat(productData.oldPrice) : undefined,
    newPrice: parseFloat(productData.newPrice),
    updatedAt: serverTimestamp(),
  }

  try {
    const { firestore } = await initializeFirebase();
    const productDoc = doc(firestore, "products", id);
    await updateDoc(productDoc, finalProductData);
  } catch (e: any) {
    return {
      message: `Database Error: Failed to update product. ${e.message}`,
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
    throw new Error("Product ID not found");
  }

  try {
    const { firestore } = await initializeFirebase();
    const productDoc = doc(firestore, "products", id);
    await deleteDoc(productDoc);
    revalidatePath("/");
  } catch (e) {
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
    const { firestore } = await initializeFirebase();
    const categoriesCollection = collection(firestore, "categories");
    await addDoc(categoriesCollection, { 
      name: validatedFields.data.name,
      createdAt: serverTimestamp(),
     });
  } catch (e: any) {
    return {
      message: `Database Error: Failed to add category. ${e.message}`,
      success: false,
    };
  }

  revalidatePath("/");
  return {
    message: "Category added successfully!",
    success: true,
  };
}
