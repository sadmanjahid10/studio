
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getFirestoreAdmin } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  oldPrice: z.any().optional(),
  newPrice: z.any(),
  description: z.string().min(1, "Description is required"),
  imageUrl: z.string(),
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
    oldPrice: validatedFields.data.oldPrice ? parseFloat(validatedFields.data.oldPrice) : null,
    newPrice: parseFloat(validatedFields.data.newPrice),
    createdAt: FieldValue.serverTimestamp(),
  };
  
  // Remove empty optional fields
  if (!productData.oldPrice) {
    delete productData.oldPrice;
  }


  try {
    const firestore = getFirestoreAdmin();
    const productsCollection = firestore.collection("products");
    await productsCollection.add(productData);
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
  
  const finalProductData: {[key: string]: any} = {
    ...productData,
    oldPrice: productData.oldPrice ? parseFloat(productData.oldPrice) : null,
    newPrice: parseFloat(productData.newPrice),
    updatedAt: FieldValue.serverTimestamp(),
  }

  if (!finalProductData.oldPrice) {
    delete finalProductData.oldPrice;
  }


  try {
    const firestore = getFirestoreAdmin();
    const productDoc = firestore.collection("products").doc(id);
    await productDoc.update(finalProductData);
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
    const firestore = getFirestoreAdmin();
    const productDoc = firestore.collection("products").doc(id);
    await productDoc.delete();
  } catch (e) {
    console.error("Failed to delete product:", e);
    // In a real app, you might want to return a state object with the error
    return {
        message: `Database Error: Failed to delete product.`,
        success: false,
    };
  }

  revalidatePath("/");
  return {
    message: "Product deleted successfully!",
    success: true,
  };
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
    const firestore = getFirestoreAdmin();
    const categoriesCollection = firestore.collection("categories");
    // Check if category already exists
    const snapshot = await categoriesCollection.where('name', '==', validatedFields.data.name).get();
    if (!snapshot.empty) {
      return {
        message: `Database Error: Category '${validatedFields.data.name}' already exists.`,
        success: false,
      }
    }
    await categoriesCollection.add({ 
      name: validatedFields.data.name,
      createdAt: FieldValue.serverTimestamp(),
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
