
'use client';

import { useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { doc, increment } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase';

/**
 * Component that tracks unique visits per session.
 * Increments daily and monthly visitor counters in Firestore.
 */
export default function VisitorTracker() {
  const db = useFirestore();

  useEffect(() => {
    // Use session storage to only count once per browser session
    const sessionTracked = sessionStorage.getItem('visited_today_v2');
    if (sessionTracked) return;

    const trackVisit = async () => {
      try {
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
        const monthStr = dateStr.substring(0, 7); // YYYY-MM

        const dailyRef = doc(db, 'stats', 'visitors', 'daily', dateStr);
        const monthlyRef = doc(db, 'stats', 'visitors', 'monthly', monthStr);

        // Atomic increments using non-blocking utility to prevent UI stalls
        setDocumentNonBlocking(dailyRef, { count: increment(1) }, { merge: true });
        setDocumentNonBlocking(monthlyRef, { count: increment(1) }, { merge: true });

        sessionStorage.setItem('visited_today_v2', 'true');
      } catch (error) {
        // Silently fail to not disturb user experience
      }
    };

    trackVisit();
  }, [db]);

  return null;
}
