
'use client';

import { useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { doc, increment, setDoc } from 'firebase/firestore';

/**
 * Component that tracks unique visits per session.
 * Increments daily and monthly visitor counters in Firestore.
 */
export default function VisitorTracker() {
  const db = useFirestore();

  useEffect(() => {
    // Prevent tracking in local development if desired, but here we track
    // Use session storage to only count once per browser session
    const sessionTracked = sessionStorage.getItem('visited_today');
    if (sessionTracked) return;

    const trackVisit = async () => {
      try {
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
        const monthStr = dateStr.substring(0, 7); // YYYY-MM

        const dailyRef = doc(db, 'stats', 'visitors', 'daily', dateStr);
        const monthlyRef = doc(db, 'stats', 'visitors', 'monthly', monthStr);

        // Atomic increments
        setDoc(dailyRef, { count: increment(1) }, { merge: true });
        setDoc(monthlyRef, { count: increment(1) }, { merge: true });

        sessionStorage.setItem('visited_today', 'true');
      } catch (error) {
        // Silently fail to not disturb user experience
        console.error('Visitor tracking failed', error);
      }
    };

    trackVisit();
  }, [db]);

  return null;
}
