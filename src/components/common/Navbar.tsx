import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Phone, Calendar, User, LogOut, Loader2, Shield, LayoutDashboard, Bot } from 'lucide-react';
import { auth, signInWithGoogle } from '../../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { AuthModal } from '../Auth/AuthModal';
import { CONTACT } from '../../constants';

import { useUserRole } from '../../hooks/useUserRole';

interface NavbarProps {
  onShowTechDashboard: () => void;
  onShowAdminDashboard: () => void;
  onShowCustomerDashboard: () => void;
  onShowVoiceAssistant: () => void;
  onOpenAuth: (role: 'customer' | 'technician') => void;
  onReturnHome: () => void;
}

export const Navbar = ({ onShowTechDashboard, onShowAdminDashboard, onShowCustomerDashboard, onShowVoiceAssistant, onOpenAuth, onReturnHome }: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(auth.currentUser);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  
  const { role, loading: roleLoading } = useUserRole();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthLoading(false);
    });

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      unsubscribe();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleAuthAction = async () => {
    if (user) {
      await signOut(auth);
    } else {
      onOpenAuth('customer');
    }
  };

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'Services', href: '#services' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'Reviews', href: '#reviews' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? 'py-4 bg-slate-950/40 backdrop-blur-md border-b border-white/5 shadow-2xl' : 'py-6 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={onReturnHome} className="flex items-center gap-2 group cursor-pointer">
            <motion.div 
              initial={{ rotate: -10 }}
              animate={{ rotate: 10 }}
              transition={{ repeat: Infinity, duration: 2, repeatType: "reverse" }}
              className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
            >
              <span className="text-white font-black text-xl">Z</span>
            </motion.div>
            <span className="text-2xl font-black tracking-tight italic font-display text-white uppercase">
              Zyphora <span className="text-cyan-400 font-normal">Air</span>
            </span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href}
              className="relative group text-sm font-black uppercase tracking-widest text-slate-300 hover:text-white transition-colors"
            >
              {link.name}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
          {user && !roleLoading && (
            <>
              {role === 'technician' && (
                <button 
                  onClick={onShowTechDashboard}
                  className="relative group text-sm font-black uppercase tracking-widest text-cyan-400 hover:text-white transition-colors flex items-center gap-2"
                >
                  <Calendar size={14} />
                  Jobs
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all duration-300 group-hover:w-full" />
                </button>
              )}
              {role === 'customer' && (
                <button 
                  onClick={onShowCustomerDashboard}
                  className="relative group text-sm font-black uppercase tracking-widest text-cyan-400 hover:text-white transition-colors flex items-center gap-2"
                >
                  <LayoutDashboard size={14} />
                  My Bookings
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all duration-300 group-hover:w-full" />
                </button>
              )}
              {role === 'admin' && (
                <button 
                  onClick={onShowAdminDashboard}
                  className="relative group text-sm font-black uppercase tracking-widest text-purple-400 hover:text-white transition-colors flex items-center gap-2"
                >
                  <Shield size={14} />
                  Admin
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-400 transition-all duration-300 group-hover:w-full" />
                </button>
              )}
            </>
          )}
        </div>

        <div className="hidden md:flex items-center gap-4">
          {isAuthLoading ? (
            <Loader2 className="animate-spin text-cyan-400" size={20} />
          ) : user ? (
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 mr-4 group px-4 py-1.5 rounded-full border border-white/5 hover:bg-white/5 transition-all">
                 <Phone size={14} className="text-cyan-400 group-hover:animate-bounce" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Support: {CONTACT.phone}</span>
               </div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="" className="w-8 h-8 rounded-xl border border-cyan-400 shadow-lg shadow-cyan-400/20" />
              </div>
              <button onClick={handleAuthAction} className="text-slate-400 hover:text-red-500 transition-colors bg-white/5 p-2 rounded-xl border border-white/5">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center">
              <button 
                onClick={() => onOpenAuth('technician')}
                className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Become a Partner
              </button>
              <button 
                onClick={() => onOpenAuth('technician')}
                className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-cyan-400 transition-colors"
              >
                Partner Sign In
              </button>
              <div className="w-[1px] h-4 bg-white/10 mx-2" />
              <button 
                onClick={() => onOpenAuth('customer')}
                className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/10 transition-all flex items-center gap-2"
              >
                <User size={14} className="text-cyan-400" />
                Customer Sign In
              </button>
            </div>
          )}
          <button 
            onClick={onShowVoiceAssistant}
            className="w-10 h-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center text-cyan-400 hover:bg-slate-800 transition-all shadow-lg active:scale-95 group relative mb-[1px]"
            title="Talk to AI"
          >
            <Bot size={18} className="group-hover:animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-ping" />
          </button>
          <a href="#pricing" className="btn-gradient text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 group italic ml-2">
            Book Service
          </a>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 text-white"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/20 mt-4 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href}
                  className="text-white font-bold uppercase tracking-widest text-xs"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              {user && !roleLoading && (
                <>
                  {role === 'technician' && (
                    <button 
                      onClick={() => { onShowTechDashboard(); setIsMobileMenuOpen(false); }}
                      className="text-cyan-400 font-bold uppercase tracking-widest text-xs text-left flex items-center gap-2"
                    >
                      <Calendar size={16} /> Technician Jobs
                    </button>
                  )}
                  {role === 'customer' && (
                    <button 
                      onClick={() => { onShowCustomerDashboard(); setIsMobileMenuOpen(false); }}
                      className="text-cyan-400 font-bold uppercase tracking-widest text-xs text-left flex items-center gap-2"
                    >
                      <LayoutDashboard size={16} /> My Bookings
                    </button>
                  )}
                  {role === 'admin' && (
                    <button 
                      onClick={() => { onShowAdminDashboard(); setIsMobileMenuOpen(false); }}
                      className="text-purple-400 font-bold uppercase tracking-widest text-xs text-left flex items-center gap-2"
                    >
                      <Shield size={16} /> Admin Panel
                    </button>
                  )}
                </>
              )}
              <hr className="border-white/10" />
              {user ? (
                <div className="space-y-4">
                   <div className="flex items-center gap-3">
                    <img src={user.photoURL || ''} alt="" className="w-10 h-10 rounded-full" />
                    <span className="font-bold">{user.displayName}</span>
                  </div>
                  <button onClick={handleAuthAction} className="text-red-500 font-bold flex items-center gap-2">
                    <LogOut size={18} /> Logout
                  </button>
                </div>
              ) : (
                <button onClick={handleAuthAction} className="flex items-center gap-2 text-lg font-medium">
                  <User size={20} />
                  Login with Google
                </button>
              )}
              <a href="#pricing" onClick={() => setIsMobileMenuOpen(false)} className="btn-gradient w-full py-4 text-center block uppercase tracking-widest text-sm font-black">
                Book Service
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

