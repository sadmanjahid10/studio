
'use client';

import { useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * Dynamically generates and injects a PWA manifest URL into the head for the Admin Panel.
 * This makes the admin dashboard installable as a standalone app with its own icon.
 */
export default function AdminPwaManager() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  useEffect(() => {
    const iconUrl = settings?.appIconUrl || settings?.logoUrl;
    if (!iconUrl) return;

    const storeName = settings?.storeName || "Dhaka Windows";

    const manifest = {
      name: `${storeName} Admin`,
      short_name: "DW Terminal",
      description: `Administrative Terminal for ${storeName}`,
      start_url: "/admin",
      display: "standalone",
      orientation: "portrait",
      background_color: "#ffffff",
      theme_color: settings?.primaryColor || "#2563eb",
      icons: [
        {
          src: iconUrl,
          sizes: "192x192",
          type: "image/png",
          purpose: "any maskable"
        },
        {
          src: iconUrl,
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable"
        }
      ]
    };

    const stringManifest = JSON.stringify(manifest);
    const blob = new Blob([stringManifest], { type: 'application/json' });
    const manifestURL = URL.createObjectURL(blob);
    
    let link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'manifest';
      document.head.appendChild(link);
    }
    
    const oldHref = link.href;
    link.href = manifestURL;

    // Set Theme Color dynamically
    let themeMeta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.name = "theme-color";
      document.head.appendChild(themeMeta);
    }
    themeMeta.content = settings?.primaryColor || "#2563eb";

    return () => {
      URL.revokeObjectURL(manifestURL);
      if (oldHref && link) link.href = oldHref;
    };
  }, [settings]);

  return null;
}
