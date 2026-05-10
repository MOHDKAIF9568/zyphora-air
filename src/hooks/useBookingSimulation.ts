import { useEffect } from 'react';
import { getMyBookings, updateBookingStatus, updateTechnicianLocation } from '../services/firebaseService';
import { auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Booking } from '../types';

export const useBookingSimulation = () => {
  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (!user) return;

      const unsubscribe = getMyBookings((bookings: Booking[]) => {
        bookings.forEach(booking => {
          // Simulation Logic:
          // If pending -> move to confirmed after 5s
          if (booking.status === 'pending') {
            setTimeout(async () => {
               await updateBookingStatus(booking.id, 'confirmed', {
                 technicianId: 'sim-tech-01',
                 technicianName: 'Rajiv Sharma',
                 notes: 'AI: Optimized technician route based on location.'
               });
            }, 5000);
          }

          // If confirmed -> move to on_the_way after 10s
          if (booking.status === 'confirmed') {
            setTimeout(async () => {
               await updateBookingStatus(booking.id, 'on_the_way');
            }, 10000);
          }

          // Location Movement Simulation for On The Way
          if (booking.status === 'on_the_way' && booking.technicianId) {
            let step = 0;
            const startLat = 28.6139; // Delhi center
            const startLng = 77.2090;
            const destLat = 28.5355; // Noida sector
            const destLng = 77.3910;
            
            const locationInterval = setInterval(async () => {
              if (step > 20) {
                clearInterval(locationInterval);
                return;
              }
              const currentLat = startLat + (destLat - startLat) * (step / 20);
              const currentLng = startLng + (destLng - startLng) * (step / 20);
              await updateTechnicianLocation(booking.technicianId, currentLat, currentLng);
              step++;
              
              if (step === 20) {
                 await updateBookingStatus(booking.id, 'in_progress');
              }
            }, 3000);
          }

          // If in_progress -> move to completed after 30s
          if (booking.status === 'in_progress') {
            setTimeout(async () => {
               await updateBookingStatus(booking.id, 'completed', { paymentStatus: 'paid' });
            }, 30000);
          }
        });
      });

      return () => unsubscribe?.();
    });
  }, []);
};
