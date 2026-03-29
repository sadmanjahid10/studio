
'use client';

import { useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * Dynamically generates and injects a PWA manifest URL into the head.
 * This allows the Admin App Icon and Name to be controlled from Firestore.
 */
export default function AdminPwaManager() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  useEffect(() => {
    // We want a square icon for PWA. Use appIconUrl if available, otherwise fallback to logoUrl.
    const iconUrl = settings?.appIconUrl || settings?.logoUrl;
    if (!iconUrl) return;

    const storeName = settings?.storeName || "Dhaka Windows";

    const manifest = {
      name: `${storeName} Admin`,
      short_name: "DW Admin",
      description: `Management Dashboard for ${storeName}`,
      start_url: "/admin",
      display: "standalone",
      orientation: "portrait",
      background_color: "#ffffff",
      theme_color: "#2563eb",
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

    // Cleanup: revoke URL and restore old href if component unmounts (rare for layout)
    return () => {
      URL.revokeObjectURL(manifestURL);
      if (oldHref && link) link.href = oldHref;
    };
  }, [settings]);

  return null;
}
