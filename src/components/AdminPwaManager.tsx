
'use client';

import { useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * Dynamically generates and injects a PWA manifest URL into the head for the Admin Panel.
 * This ensures the admin panel is installable as a standalone app with its own branding.
 */
export default function AdminPwaManager() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  useEffect(() => {
    // 1. Prepare Manifest Data
    const iconUrl = settings?.appIconUrl || settings?.logoUrl || '/favicon.ico';
    const storeName = settings?.storeName || "Dhaka Windows";
    const primaryColor = settings?.primaryColor || "#2563eb";

    const manifest = {
      name: `${storeName} Admin`,
      short_name: "DW Admin",
      description: `Administrative Terminal for ${storeName}`,
      start_url: "/admin",
      display: "standalone",
      display_override: ["standalone", "window-controls-overlay"],
      orientation: "portrait",
      background_color: "#ffffff",
      theme_color: primaryColor,
      icons: [
        {
          src: iconUrl,
          sizes: "192x192",
          type: "image/png",
          purpose: "any"
        },
        {
          src: iconUrl,
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable"
        }
      ]
    };

    // 2. Inject Dynamic Manifest
    const stringManifest = JSON.stringify(manifest);
    const blob = new Blob([stringManifest], { type: 'application/manifest+json' });
    const manifestURL = URL.createObjectURL(blob);
    
    let link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'manifest';
      document.head.appendChild(link);
    }
    
    const oldHref = link.href;
    link.href = manifestURL;

    // 3. Update Theme Color Meta Tag
    let themeMeta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.name = "theme-color";
      document.head.appendChild(themeMeta);
    }
    themeMeta.content = primaryColor;

    // 4. Update Apple Specific Tags
    let appleIcon = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement;
    if (!appleIcon) {
      appleIcon = document.createElement('link');
      appleIcon.rel = "apple-touch-icon";
      document.head.appendChild(appleIcon);
    }
    appleIcon.href = iconUrl;

    return () => {
      URL.revokeObjectURL(manifestURL);
      if (oldHref && link) link.href = oldHref;
    };
  }, [settings]);

  return null;
}
