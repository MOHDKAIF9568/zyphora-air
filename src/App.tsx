/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/common/Navbar';
import { Hero } from './components/sections/Hero';
import { Services } from './components/sections/Services';
import { WhyChooseUs } from './components/sections/WhyChooseUs';
import { DetailedServices } from './components/sections/DetailedServices';
import { Reviews } from './components/sections/Reviews';
import { Pricing } from './components/sections/Pricing';
import { Gallery } from './components/sections/Gallery';
import { FAQ } from './components/sections/FAQ';
import { Contact } from './components/sections/Contact';
import { Footer } from './components/common/Footer';
import { AIChatbot } from './components/AI/AIChatbot';
import { BookingTimeline } from './components/Dashboard/BookingTimeline';
import { TechnicianDashboard } from './components/Dashboard/TechnicianDashboard';
import { CustomerDashboard } from './components/Dashboard/CustomerDashboard';
import { Calendar, CreditCard, LayoutDashboard, Settings, Shield, CheckCircle2, Phone, X, MessageSquare } from 'lucide-react';
import { useBookingSimulation } from './hooks/useBookingSimulation';
import { updateBookingStatus, updateBookingPayment } from './services/firebaseService';

import { WhatsAppButton } from './components/common/WhatsAppButton';

import { AdminPanel } from './components/Admin/AdminPanel';
import { AdminLogin } from './components/Admin/AdminLogin';
import { VoiceAssistant } from './components/AI/VoiceAssistant';
import { BookingModal } from './components/Booking/BookingModal';

import { AuthModal } from './components/Auth/AuthModal';

import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useUserRole } from './hooks/useUserRole';

import { Toaster, toast } from 'react-hot-toast';
import { doc, getDocFromCache, getDocFromServer } from 'firebase/firestore';
import { db } from './lib/firebase';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const { role, loading: roleLoading } = useUserRole();

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error: any) {
        if (error.message?.includes('offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();
  }, []);
  const [showTechDashboard, setShowTechDashboard] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showCustomerDashboard, setShowCustomerDashboard] = useState(false);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authRole, setAuthRole] = useState<'customer' | 'technician'>('customer');
  const [isAdminPortal, setIsAdminPortal] = useState(false);
  
  const [bookingModal, setBookingModal] = useState<{ open: boolean, service: any }>({ open: false, service: null });

  useBookingSimulation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });

    if (window.location.pathname === '/secure-owner-portal') {
      setIsAdminPortal(true);
    }

    return () => unsub();
  }, []);

  const openAuth = (role: 'customer' | 'technician') => {
    setAuthRole(role);
    setIsAuthModalOpen(true);
  };

  const handleBookingClick = (service: any) => {
    if (!auth.currentUser) {
      toast.error('Please sign in to book a service');
      openAuth('customer');
      return;
    }
    setBookingModal({ open: true, service });
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const payment = urlParams.get('payment');
    const bookingId = urlParams.get('bookingId');

    if (payment === 'success' && bookingId) {
      toast.success('Payment Received Successfully!');
      updateBookingPayment(bookingId, 'DEMO_PAY_ID_' + Math.random().toString(36).substr(2, 9), 'paid');
      // Clean up URL
      window.history.replaceState({}, document.title, "/");
    } else if (payment === 'failed') {
      toast.error('Payment Failed. Please try again.');
    }
  }, []);

  if (isAdminPortal) {
    if (user && role === 'admin') {
      return (
        <div className="bg-slate-50 min-h-screen">
          <Toaster position="top-right" />
          <AdminPanel onClose={() => {
            window.history.replaceState({}, document.title, "/");
            setIsAdminPortal(false);
          }} />
        </div>
      );
    }
    return (
      <div className="bg-slate-950 min-h-screen">
        <Toaster position="top-right" />
        <AdminLogin onLoginSuccess={() => window.location.reload()} />
      </div>
    );
  }

  return (
    <div className="relative">
      <Toaster position="top-right" />
      <WhatsAppButton />

      <AnimatePresence>
        {showTechDashboard && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100]"
          >
            <TechnicianDashboard onClose={() => setShowTechDashboard(false)} />
          </motion.div>
        )}
        {showAdminDashboard && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100]"
          >
            <AdminPanel onClose={() => setShowAdminDashboard(false)} />
          </motion.div>
        )}
        {showCustomerDashboard && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100]"
          >
             <CustomerDashboard onClose={() => setShowCustomerDashboard(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar 
        onShowTechDashboard={() => setShowTechDashboard(true)} 
        onShowAdminDashboard={() => setShowAdminDashboard(true)} 
        onShowCustomerDashboard={() => setShowCustomerDashboard(true)}
        onShowVoiceAssistant={() => setShowVoiceAssistant(true)}
        onOpenAuth={openAuth}
        onReturnHome={() => {
          setShowTechDashboard(false);
          setShowAdminDashboard(false);
          setShowCustomerDashboard(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      
      <main>
        <Hero />
        
        <Services onBook={handleBookingClick} />
        <WhyChooseUs />
        <DetailedServices onBook={handleBookingClick} />
        <Reviews />
        
        {/* Booking Demo Section */}
        <section className="py-24 bg-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-blue-600 font-bold uppercase tracking-widest text-sm mb-4 block">Real-time Experience</span>
              <h2 className="text-4xl md:text-5xl font-bold font-display text-brand-dark mb-6">
                Always Know Where Your <br /> <span className="text-blue-600">Expert Is</span>
              </h2>
              <p className="text-slate-500 mb-8 max-w-md">
                Our advanced tracking system gives you transparent, second-by-second updates on your service status. From confirmation to completion.
              </p>
              <div className="space-y-6">
                {[
                  { icon: <Calendar />, title: "Smart Scheduling", desc: "Choose your preferred time slot instantly." },
                  { icon: <CreditCard />, title: "Secure Payments", desc: "Pay via UPI, Cards or Wallet after service." }
                ].map((f, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      {f.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-brand-dark">{f.title}</h4>
                      <p className="text-sm text-slate-500">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, rotateY: 20 }}
              whileInView={{ opacity: 1, rotateY: 0 }}
              className="perspective-1000"
            >
              <BookingTimeline />
            </motion.div>
          </div>
        </section>

        <Pricing onBook={handleBookingClick} />
        <Gallery />
        <FAQ />
        <Contact />
        
        {bookingModal.open && (
           <BookingModal 
             isOpen={bookingModal.open} 
             onClose={() => setBookingModal({ open: false, service: null })} 
             service={bookingModal.service}
             onSuccess={() => setShowCustomerDashboard(true)}
           />
        )}

        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={() => setIsAuthModalOpen(false)} 
          initialRole={authRole}
        />
      </main>

      <Footer onPartnerWithUs={() => openAuth('technician')} />
      <AIChatbot />
      <VoiceAssistant isOpen={showVoiceAssistant} onClose={() => setShowVoiceAssistant(false)} />
      
      {/* Hidden/Bonus: Technician Dashboard Toggle (Floating for demo) */}
      <div className="fixed top-1/2 left-0 -translate-y-1/2 z-50">
        <div className="bg-brand-dark text-white p-2 rounded-r-xl border-y border-r border-white/10 shadow-2xl space-y-4">
          <button 
            onClick={() => setShowVoiceAssistant(true)}
            className="p-2 hover:text-cyan-400 transition-colors animate-pulse" 
            title="AI Voice Call (Simulation)"
          >
            <Phone size={20} />
          </button>
          
          {(role === 'technician' || role === 'admin') && (
            <button 
              onClick={() => setShowTechDashboard(true)}
              className="p-2 hover:text-cyan-400 transition-colors" 
              title="Technician Portal"
            >
              <LayoutDashboard size={20} />
            </button>
          )}

          <button className="p-2 hover:text-cyan-400 transition-colors" title="Settings">
            <Settings size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

