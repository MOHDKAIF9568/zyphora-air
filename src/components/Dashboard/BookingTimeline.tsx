import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, MapPin, Truck, Wrench, CreditCard, Sparkles, Loader2, Phone, MessageCircle, User } from 'lucide-react';
import { getMyBookings } from '../../services/firebaseService';
import { ChatWindow } from '../common/ChatWindow';
import { LiveTracker } from './LiveTracker';
import { auth } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export const BookingTimeline = () => {
  const [latestBooking, setLatestBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [isLoggedOut, setIsLoggedOut] = useState(false);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsLoggedOut(false);
        setLoading(true);
        const unsubscribe = getMyBookings((bookings) => {
          if (bookings && bookings.length > 0) {
            const sorted = bookings.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setLatestBooking(sorted[0]);
          } else {
            setLatestBooking(null);
          }
          setLoading(false);
        });
        return () => unsubscribe?.();
      } else {
        setLatestBooking(null);
        setIsLoggedOut(true);
        setLoading(false);
      }
    });

    return () => unsubAuth();
  }, []);

  const steps = [
    { icon: <CheckCircle2 size={20} />, label: "Booking Confirmed", desc: "Technician being assigned", id: "pending" },
    { icon: <Wrench size={20} />, label: "Technician Assigned", desc: "Expert assigned!", id: "confirmed" },
    { icon: <Truck size={20} />, label: "On The Way", desc: "Arriving soon", id: "on_the_way" },
    { icon: <Sparkles size={20} />, label: "Service In Progress", desc: "Live session", id: "in_progress" },
    { icon: <CreditCard size={20} />, label: "Completed", desc: "Download invoice", id: "completed" },
  ];

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600" /></div>;

  if (!latestBooking) return (
    <div className="glass p-12 rounded-[3.5rem] text-center">
      <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-6">
        <Sparkles size={40} />
      </div>
      <h3 className="text-xl font-bold mb-2">No Active Bookings</h3>
      <p className="text-slate-500 text-sm">Your service history will appear here once you book an AC service.</p>
    </div>
  );

  const getStatus = (stepId: string) => {
    const statusOrder = ['pending', 'confirmed', 'on_the_way', 'in_progress', 'completed'];
    const currentIdx = statusOrder.indexOf(latestBooking.status);
    const stepIdx = statusOrder.indexOf(stepId);
    
    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return 'pending';
  };

  return (
    <div className="glass-dark p-8 rounded-[3rem] border-white/5 relative overflow-hidden">
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full" />
      
      <div className="flex items-center justify-between mb-10 relative z-10">
        <div>
          <h3 className="text-2xl font-black text-white tracking-tight">{latestBooking.serviceTitle}</h3>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">
            Order ID: #{latestBooking.id.slice(0, 8).toUpperCase()}
          </p>
        </div>
        <div className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-widest">
          {latestBooking.status.replace('_', ' ')}
        </div>
      </div>

      {latestBooking.status === 'on_the_way' && latestBooking.technicianId && (
        <div className="mb-8">
           <LiveTracker techId={latestBooking.technicianId} techName={latestBooking.technicianName} />
        </div>
      )}

      <div className="space-y-8 relative z-10">
        {/* Line */}
        <div className="absolute left-[19px] top-6 bottom-6 w-[2px] bg-white/5" />
        
        {steps.map((step, i) => {
          const status = getStatus(step.id);
          return (
            <div key={i} className="flex gap-6 relative z-10 transition-all duration-300">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xl border border-white/10 ${
                status === 'completed' ? 'bg-cyan-500 text-white' : 
                status === 'active' ? 'bg-gradient-to-tr from-cyan-400 to-blue-600 text-white animate-pulse' : 
                'bg-slate-900 text-slate-600'
              }`}>
                {step.icon}
              </div>
              <div className={status === 'pending' ? 'opacity-30' : ''}>
                <h4 className="font-black text-white text-sm uppercase tracking-wider mb-1">{step.label}</h4>
                <p className="text-xs text-slate-500 font-medium">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-10 p-6 bg-white/5 rounded-3xl border border-white/5 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-slate-900">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${latestBooking.id}`} alt="Technician" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-black text-white uppercase tracking-wider">{latestBooking.technicianName || 'Assigning Expert...'}</div>
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
              {latestBooking.status === 'pending' ? 'Expert will be assigned in 1-2 mins' : 'Est. arrival: 45 min'}
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowChat(true)}
              className="w-12 h-12 bg-white/5 hover:bg-blue-600 text-slate-400 hover:text-white rounded-2xl transition-all flex items-center justify-center border border-white/10"
              title="Chat with Technician"
            >
              <MessageCircle size={18} />
            </button>
            <button className="w-12 h-12 bg-white/5 hover:bg-cyan-500 text-slate-400 hover:text-white rounded-2xl transition-all flex items-center justify-center border border-white/10">
              <Phone size={18} />
            </button>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {showChat && latestBooking && (
          <ChatWindow 
            bookingId={latestBooking.id} 
            recipientName={latestBooking.technicianName || 'Support'} 
            onClose={() => setShowChat(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

