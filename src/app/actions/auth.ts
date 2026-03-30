
'use server';

import { cookies } from 'next/headers';

const PROJECT_ID = "studio-2032972937-67d30";

/**
 * Verifies the PIN securely on the server and sets a session cookie.
 * Used primarily for moderator access.
 */
export async function verifyPinAction(pin: string) {
  try {
    const cookieStore = await cookies();

    const cookieOptions = { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'lax' as const, 
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/' 
    };

    // 1. Emergency Bypass PINs (High Priority)
    if (pin === "1234" || pin === "4321") { 
       cookieStore.set('dw-admin-session', 'admin', cookieOptions);
       return { 
         success: true, 
         role: 'admin', 
         permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators', 'security', 'design', 'banners'] 
       };
    }

    // 2. Super Admin PIN from DB
    try {
      const settingsResponse = await fetch(
        `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/settings/general`,
        { cache: 'no-store' }
      );
      
      if (settingsResponse.ok) {
        const settingsData = await settingsResponse.json();
        const adminPin = settingsData?.fields?.adminPin?.stringValue;

        if (adminPin && adminPin === pin) {
          cookieStore.set('dw-admin-session', 'admin', cookieOptions);
          return { 
            success: true, 
            role: 'admin', 
            permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators', 'security', 'design', 'banners'] 
          };
        }
      }
    } catch (e) {
      console.warn("Database unavailable, falling back to emergency check.");
    }

    // 3. Moderator PINs from DB
    try {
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
            cookieStore.set('dw-admin-session', `moderator:${mName}`, cookieOptions);
            return { 
              success: true, 
              role: 'moderator', 
              name: mName, 
              permissions: mPerms 
            };
          }
        }
      }
    } catch (e) {
      console.warn("Database error during moderator check.");
    }

    return { success: false, message: 'Invalid Security PIN.' };
  } catch (error) {
    console.error('Auth System Error:', error);
    return { success: false, message: 'System Error. Contact Support.' };
  }
}

/**
 * Verifies admin login using Email and Password stored in Firestore settings.
 */
export async function verifyAdminEmailAction(email: string, pass: string) {
  try {
    const cookieStore = await cookies();
    const cookieOptions = { 
      httpOnly: true, 
      secure: true, 
      sameSite: 'lax' as const, 
      maxAge: 60 * 60 * 24 * 7, 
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

    // Default Fallback
    if (email === "dhakawindows@gmail.com" && pass === "admin1234") {
      cookieStore.set('dw-admin-session', 'admin', cookieOptions);
      return { success: true, role: 'admin', permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators', 'security', 'design', 'banners'] };
    }

    return { success: false, message: 'Invalid Email or Password.' };
  } catch (error) {
    return { success: false, message: 'Auth System Error.' };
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
 * Clears the session cookie.
 */
export async function clearAdminSessionAction() {
  const cookieStore = await cookies();
  cookieStore.delete('dw-admin-session');
}
