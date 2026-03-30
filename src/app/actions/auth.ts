
'use server';

import { cookies } from 'next/headers';

const PROJECT_ID = "studio-2032972937-67d30";

/**
 * Sets a secure admin session cookie after the client has verified 
 * credentials with Firebase Auth and confirmed the email matches the owner.
 */
export async function setAdminSessionAction(email: string) {
  try {
    const cookieStore = await cookies();
    
    // Fetch the owner email from Firestore to verify the authorization server-side
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/settings/general`,
      { cache: 'no-store' }
    );

    if (response.ok) {
      const settingsData = await response.json();
      const dbOwnerEmail = settingsData?.fields?.ownerEmail?.stringValue;

      // Only set the session if the email matches the database owner
      if (email === dbOwnerEmail) {
        cookieStore.set('dw-admin-session', 'admin', { 
          httpOnly: true, 
          secure: true, 
          sameSite: 'lax' as const, 
          maxAge: 60 * 60 * 24 * 7, // 7 days
          path: '/' 
        });
        return { success: true };
      }
    }

    return { success: false, message: 'Unauthorized: Email does not match master admin.' };
  } catch (error) {
    return { success: false, message: 'Auth session error.' };
  }
}

/**
 * Gets the current admin session from the cookie.
 */
export async function getAdminSessionAction() {
  const cookieStore = await cookies();
  const session = cookieStore.get('dw-admin-session')?.value;
  
  if (!session) return null;
  
  if (session === 'admin') {
    return { role: 'admin', permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators', 'security', 'design', 'banners'] };
  }
  
  return null;
}

/**
 * Clears the session cookie.
 */
export async function clearAdminSessionAction() {
  const cookieStore = await cookies();
  cookieStore.delete('dw-admin-session');
}
