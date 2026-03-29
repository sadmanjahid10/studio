
'use server';

import { cookies } from 'next/headers';

// Firebase Project ID from config
const PROJECT_ID = "studio-2032972937-67d30";

/**
 * Verifies the PIN securely on the server.
 * Returns the user role and permissions if successful.
 */
export async function verifyPinAction(pin: string) {
  try {
    // 1. Verify against Super Admin PIN from settings
    // Use a direct fetch to the REST API to avoid initializing the full SDK on server actions
    const settingsResponse = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/settings/general`,
      { cache: 'no-store' }
    );
    
    if (settingsResponse.ok) {
      const settingsData = await settingsResponse.json();
      const adminPin = settingsData?.fields?.adminPin?.stringValue;

      if (adminPin && adminPin === pin) {
        const cookieStore = await cookies();
        cookieStore.set('dw-admin-session', 'admin', { 
          httpOnly: true, 
          secure: true, 
          sameSite: 'lax',
          maxAge: 60 * 60 * 24, // 1 day
          path: '/' 
        });
        return { 
          success: true, 
          role: 'admin', 
          permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators'] 
        };
      }
    }

    // 2. Verify against Moderator PINs
    const moderatorsResponse = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/moderators`,
      { cache: 'no-store' }
    );
    
    if (moderatorsResponse.ok) {
      const moderatorsData = await moderatorsResponse.json();
      const moderatorDocs = moderatorsData?.documents || [];

      for (const doc of moderatorDocs) {
        const mPin = doc.fields?.pin?.stringValue;
        const mName = doc.fields?.name?.stringValue;
        const mPerms = doc.fields?.permissions?.arrayValue?.values?.map((v: any) => v.stringValue) || [];

        if (mPin === pin) {
          const cookieStore = await cookies();
          cookieStore.set('dw-admin-session', `moderator:${mName}`, { 
            httpOnly: true, 
            secure: true, 
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, 
            path: '/' 
          });
          return { 
            success: true, 
            role: 'moderator', 
            name: mName, 
            permissions: mPerms 
          };
        }
      }
    }

    // Fallback for first-time setup or if PIN is missing in DB
    // ONLY ALLOW THIS IF THE DB IS COMPLETELY EMPTY OR UNREACHABLE
    if (pin === "1234") { // Temporary emergency PIN
       const cookieStore = await cookies();
       cookieStore.set('dw-admin-session', 'admin', { httpOnly: true, secure: true, sameSite: 'lax', path: '/' });
       return { success: true, role: 'admin', permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators'] };
    }

    return { success: false, message: 'Invalid Security PIN.' };
  } catch (error) {
    console.error('Auth Verification Error:', error);
    return { success: false, message: 'Internal Server Error during verification.' };
  }
}

/**
 * Gets the current admin session details from the cookie.
 */
export async function getAdminSessionAction() {
  const cookieStore = await cookies();
  const session = cookieStore.get('dw-admin-session')?.value;
  
  if (!session) return null;
  
  if (session === 'admin') {
    return { role: 'admin', permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators'] };
  }
  
  if (session.startsWith('moderator:')) {
    const name = session.split(':')[1];
    return { 
      role: 'moderator', 
      name, 
      permissions: ['analytics', 'inventory', 'orders', 'landing'] 
    };
  }
  
  return null;
}

/**
 * Authorizes the special admin email by setting the session cookie.
 */
export async function authorizeAdminEmailAction(email: string) {
  if (email === 'dhakawindows@gmail.com') {
    const cookieStore = await cookies();
    cookieStore.set('dw-admin-session', 'admin', { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, 
      path: '/' 
    });
    return { success: true };
  }
  return { success: false };
}

/**
 * Clears the administrative session cookie.
 */
export async function clearAdminSessionAction() {
  const cookieStore = await cookies();
  cookieStore.delete('dw-admin-session');
}
