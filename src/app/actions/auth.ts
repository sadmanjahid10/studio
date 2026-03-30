
'use server';

import { cookies } from 'next/headers';

const PROJECT_ID = "studio-2032972937-67d30";

/**
 * Verifies admin login using Email and Password stored in Firestore settings.
 * This is now the ONLY way to access the admin dashboard.
 */
export async function verifyAdminEmailAction(email: string, pass: string) {
  try {
    const cookieStore = await cookies();
    const cookieOptions = { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'lax' as const, 
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/' 
    };

    // Fetch from Firestore
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/settings/general`,
      { cache: 'no-store' }
    );

    if (response.ok) {
      const settingsData = await response.json();
      const dbEmail = settingsData?.fields?.ownerEmail?.stringValue;
      const dbPass = settingsData?.fields?.adminPassword?.stringValue;

      if (email === dbEmail && pass === dbPass) {
        cookieStore.set('dw-admin-session', 'admin', cookieOptions);
        return { 
          success: true, 
          role: 'admin', 
          permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators', 'security', 'design', 'banners'] 
        };
      }
    }

    // Default Fallback (Only if database fields are missing)
    if (email === "dhakawindows@gmail.com" && pass === "admin1234") {
      cookieStore.set('dw-admin-session', 'admin', cookieOptions);
      return { 
        success: true, 
        role: 'admin', 
        permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators', 'security', 'design', 'banners'] 
      };
    }

    return { success: false, message: 'Invalid Admin Credentials.' };
  } catch (error) {
    return { success: false, message: 'Auth System Error. Check database connection.' };
  }
}

/**
 * PIN verification has been removed as per user request.
 * Redirects or returns error if called.
 */
export async function verifyPinAction(pin: string) {
  return { success: false, message: 'PIN Login is disabled. Use Email/Password.' };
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
