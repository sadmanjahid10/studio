import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  setDoc,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import type { Product, Category, Banner } from "@/lib/types";

// Your web app's Firebase configuration
// IMPORTANT: Replace with your own Firebase project configuration
// It's recommended to use environment variables for this
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

const PRODUCTS_COLLECTION = "products";
const CATEGORIES_COLLECTION = "categories";
const CONFIG_COLLECTION = "config";
const BANNER_DOC = "banner";


// Function to get all products from Firestore
export async function getProducts(): Promise<Product[]> {
  try {
    const productsCollection = collection(db, PRODUCTS_COLLECTION);
    const q = query(productsCollection, orderBy("createdAt", "desc"));
    const productSnapshot = await getDocs(q);
    const productList = productSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Product[];
    return productList;
  } catch (error) {
    console.error("Error fetching products: ", error);
    // In a real app, you'd want to handle this error more gracefully
    return [];
  }
}

// Function to add a new product to Firestore
export async function addProduct(product: Omit<Product, 'id' | 'createdAt'>) {
  try {
    const productsCollection = collection(db, PRODUCTS_COLLECTION);
    await addDoc(productsCollection, {
      ...product,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error adding product: ", error);
    throw new Error("Failed to add product to the database.");
  }
}

// Function to update an existing product in Firestore
export async function updateProduct(id: string, product: Omit<Product, 'id' | 'createdAt'>) {
    try {
        const productDoc = doc(db, PRODUCTS_COLLECTION, id);
        await updateDoc(productDoc, {
            ...product,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error("Error updating product: ", error);
        throw new Error("Failed to update product in the database.");
    }
}


// Function to delete a product from Firestore
export async function deleteProduct(id: string) {
  try {
    const productDoc = doc(db, PRODUCTS_COLLECTION, id);
    await deleteDoc(productDoc);
  } catch (error) {
    console.error("Error deleting product: ", error);
    throw new Error("Failed to delete product from the database.");
  }
}

// Function to get all categories from Firestore
export async function getCategories(): Promise<Category[]> {
    try {
        const categoriesCollection = collection(db, CATEGORIES_COLLECTION);
        const q = query(categoriesCollection, orderBy("createdAt", "desc"));
        const categorySnapshot = await getDocs(q);
        const categoryList = categorySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        })) as Category[];
        return categoryList;
    } catch (error) {
        console.error("Error fetching categories: ", error);
        return [];
    }
}

// Function to add a new category to Firestore
export async function addCategory(category: { name: string }) {
    try {
        const categoriesCollection = collection(db, CATEGORIES_COLLECTION);
        await addDoc(categoriesCollection, {
            ...category,
            createdAt: serverTimestamp(),
        });
    } catch (error) {
        console.error("Error adding category: ", error);
        throw new Error("Failed to add category to the database.");
    }
}


// Function to get the banner data from Firestore
export async function getBanner(): Promise<Banner | null> {
    try {
        const bannerDocRef = doc(db, CONFIG_COLLECTION, BANNER_DOC);
        const bannerSnapshot = await getDoc(bannerDocRef);
        if (bannerSnapshot.exists()) {
            return bannerSnapshot.data() as Banner;
        }
        return null;
    } catch (error) {
        console.error("Error fetching banner: ", error);
        // Don't throw an error, just return null or an empty object.
        // This prevents the app from crashing if the banner doc doesn't exist or there's a permission issue.
        return null;
    }
}

// Function to update the banner data in Firestore
export async function updateBanner(banner: Omit<Banner, 'id'>) {
    try {
        const bannerDocRef = doc(db, CONFIG_COLLECTION, BANNER_DOC);
        await setDoc(bannerDocRef, banner, { merge: true });
    } catch (error) {
        console.error("Error updating banner: ", error);
        throw new Error("Failed to update banner in the database.");
    }
}
