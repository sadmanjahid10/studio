
'use client';

import { useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * A client component that listens to SiteSettings in Firestore
 * and injects a dynamic CSS variable override for the primary brand color.
 */
export default function DynamicThemeListener() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  useEffect(() => {
    if (settings?.primaryColor) {
      // Convert Hex to HSL or just set the variable if the CSS supports it.
      // Shadcn uses HSL by default, but we can override the variable directly with Hex
      // if we ensure it doesn't break opacity modifiers.
      // A more robust way is to inject a <style> tag.
      
      let styleTag = document.getElementById('dynamic-brand-theme');
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = 'dynamic-brand-theme';
        document.head.appendChild(styleTag);
      }

      // We override the --primary variable. 
      // Note: Tailwind/Shadcn usually expects HSL components for opacity.
      // To support Hex, we use a simple override but beware of opacity.
      styleTag.innerHTML = `
        :root {
          --primary: ${hexToHsl(settings.primaryColor)};
        }
      `;
    }
  }, [settings]);

  return null;
}

// Helper to convert Hex to HSL string compatible with Shadcn (e.g. "221.2 83.2% 53.3%")
function hexToHsl(hex: string): string {
  // Remove hash if present
  hex = hex.replace(/^#/, '');
  
  // Parse r, g, b
  let r = parseInt(hex.substring(0, 2), 16) / 255;
  let g = parseInt(hex.substring(2, 4), 16) / 255;
  let b = parseInt(hex.substring(4, 6), 16) / 255;

  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  h = Math.round(h * 360);
  s = Math.round(s * 100);
  l = Math.round(l * 100);

  return `${h} ${s}% ${l}%`;
}
