
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
} from "@/firebase/non-blocking-updates";
import { collection, doc, serverTimestamp, getFirestore } from "firebase/firestore";
import { getSdks, initializeFirebase } from "@/firebase";

const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  oldPrice: z.coerce.number().positive("Old price must be a positive number").optional(),
  newPrice: z.coerce.number().positive("New price must be a positive number"),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string().min(1, "Image URL is required").refine(val => val.startsWith('http') || val.startsWith('data:image'), {
    message: "Must be a valid URL or data URI"
  }),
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
  
  const productData = {
    ...validatedFields.data,
    createdAt: serverTimestamp(),
  };

  try {
    // This is a server action, so we need to initialize firebase admin here
    const { firestore } = getSdks(initializeFirebase().firebaseApp);
    const productsCollection = collection(firestore, "products");
    await addDocumentNonBlocking(productsCollection, productData);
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
  
  const finalProductData = {
    ...productData,
    updatedAt: serverTimestamp(),
  }

  try {
    const { firestore } = getSdks(initializeFirebase().firebaseApp);
    const productDoc = doc(firestore, "products", id);
    updateDocumentNonBlocking(productDoc, finalProductData);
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
    // In a real app you would handle this error more gracefully
    throw new Error("Product ID not found");
  }

  try {
    const { firestore } = getSdks(initializeFirebase().firebaseApp);
    const productDoc = doc(firestore, "products", id);
    deleteDocumentNonBlocking(productDoc);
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
    const { firestore } = getSdks(initializeFirebase().firebaseApp);
    const categoriesCollection = collection(firestore, "categories");
    await addDocumentNonBlocking(categoriesCollection, { 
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


const BannerSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().min(1, "Subtitle is required"),
  buttonText: z.string().min(1, "Button text is required"),
  imageUrl: z.string().min(1, "Image URL is required").refine(val => val.startsWith('http') || val.startsWith('data:image'), {
    message: "Must be a valid URL or data URI"
  }),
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
    const { firestore } = getSdks(initializeFirebase().firebaseApp);
    const bannerDoc = doc(firestore, "config", "banner");
    updateDocumentNonBlocking(bannerDoc, validatedFields.data);
  } catch (e: any) {
    return {
      message: `Database Error: Failed to update banner. ${e.message}`,
      success: false,
    };
  }

  revalidatePath("/");
  return {
    message: "Banner updated successfully!",
    success: true,
  };
}
