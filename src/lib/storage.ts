
import { FirebaseStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

/**
 * Uploads a file to Firebase Storage and returns the download URL.
 * @param storage The Firebase Storage instance.
 * @param file The file to upload.
 * @param path The path in the storage bucket where the file should be saved.
 * @returns A promise that resolves with the public download URL of the uploaded file.
 */
export async function uploadFile(storage: FirebaseStorage, file: File, path: string): Promise<string> {
  if (!file) {
    throw new Error("No file provided for upload.");
  }
  if (!storage) {
    throw new Error("Firebase Storage is not initialized.");
  }

  const storageRef = ref(storage, path);

  try {
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading file to Firebase Storage:", error);
    // Re-throw a more user-friendly error or handle it as needed.
    throw new Error("Failed to upload file.");
  }
}
