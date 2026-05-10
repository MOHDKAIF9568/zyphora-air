import { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

export type UserRole = 'customer' | 'technician' | 'admin' | null;

export function useUserRole() {
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Check Admin first
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          if (adminDoc.exists()) {
            setRole('admin');
            setLoading(false);
            return;
          }

          // Check Technician
          const techDoc = await getDoc(doc(db, 'technicians', user.uid));
          if (techDoc.exists()) {
            setRole('technician');
            setLoading(false);
            return;
          }

          // Default to customer
          setRole('customer');
        } catch (error) {
          console.error("Error fetching user role:", error);
          setRole('customer');
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { role, loading };
}
