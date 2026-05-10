import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  MapPin, 
  ChevronRight, 
  Loader2, 
  Eye, 
  EyeOff, 
  Sparkles,
  ShieldCheck,
  Wrench,
  CheckCircle2
} from 'lucide-react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { auth, db, signInWithGoogle } from '../../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  initialRole?: 'customer' | 'technician';
}

export const AuthModal = ({ isOpen, onClose, initialMode = 'login', initialRole = 'customer' }: AuthModalProps) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    whatsapp: '',
    address: '',
    city: 'Select City',
    serviceType: 'Select Service',
    userType: initialRole
  });

  // Sync mode and userType when props change
  React.useEffect(() => {
    setMode(initialMode);
    setFormData(prev => ({ ...prev, userType: initialRole }));
    setStep(1);
  }, [initialMode, initialRole, isOpen]);

  const handleNextStep = () => {
    if (formData.userType === 'technician' && step === 1) {
      if (formData.serviceType === 'Select Service' || formData.city === 'Select City' || !formData.whatsapp) {
        setError("Please fill all details to continue");
        return;
      }
      setError(null);
      setStep(2);
    } else {
      setStep(2);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match");
        }
        
        const userCred = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        await updateProfile(userCred.user, { displayName: formData.name });
        
        // Store in Firestore
        await setDoc(doc(db, 'users', userCred.user.uid), {
          uid: userCred.user.uid,
          name: formData.name,
          email: formData.email,
          phone: formData.userType === 'technician' ? formData.whatsapp : formData.phone,
          whatsapp: formData.whatsapp,
          address: formData.address,
          city: formData.city,
          role: formData.userType,
          createdAt: serverTimestamp()
        });

        // If technician, create tech profile too
        if (formData.userType === 'technician') {
          await setDoc(doc(db, 'technicians', userCred.user.uid), {
            uid: userCred.user.uid,
            name: formData.name,
            email: formData.email,
            status: 'online',
            rating: 5,
            completedJobs: 0,
            experience: 1,
            specialization: [formData.serviceType || 'Maintenance'],
            city: formData.city
          });
        }
        setSuccess(true);
      } else {
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
        onClose();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithGoogle();
      const user = result.user;
      
      // Check if profile exists
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          role: formData.userType, // Use the role selected in the UI
          createdAt: serverTimestamp()
        });
        
        if (formData.userType === 'technician') {
          await setDoc(doc(db, 'technicians', user.uid), {
            uid: user.uid,
            name: user.displayName,
            email: user.email,
            status: 'online',
            rating: 5,
            completedJobs: 0,
            experience: 1,
            specialization: ['General'],
            city: 'Noida'
          });
        }
      }
      onClose();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        // User closed the popup, just stop loading and don't show error
        console.log('User cancelled Google sign-in');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl glass-dark rounded-[3.5rem] overflow-hidden shadow-2xl border-white/10 flex flex-col md:flex-row"
        >
          {/* Aesthetic Sidebar */}
          <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-cyan-600 to-blue-700 p-10 flex-col justify-between text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
            </div>
            
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-xl mb-6 shadow-xl">
                <Sparkles size={24} />
              </div>
              <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-tight">
                {mode === 'login' ? 'Welcome Back Elite' : 'Join the Command Center'}
              </h2>
              <p className="text-cyan-100 text-sm mt-4 font-bold leading-relaxed opacity-80 uppercase tracking-widest text-[10px]">
                {mode === 'login' 
                  ? 'Access your premium AC dashboard and track live requests.' 
                  : 'Get premium service within 60 minutes. Join Noida\'s fastest AC network.'}
              </p>
            </div>

            <div className="relative z-10 space-y-4">
               <div className="flex items-center gap-3">
                 <ShieldCheck className="text-cyan-400" size={20} />
                 <span className="text-[10px] font-black uppercase tracking-widest">Secured by Zyphora Guard</span>
               </div>
               <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                 <div className="h-full w-2/3 bg-cyan-400" />
               </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="flex-1 p-8 md:p-12 max-h-[90vh] overflow-y-auto scrollbar-hide">
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 text-slate-400 z-20"
            >
              <X size={20} />
            </button>

            {!success ? (
              <div className="space-y-8">
                {formData.userType === 'technician' && mode === 'register' ? (
                  <div className="text-center space-y-4 mb-2">
                    <h2 className="text-3xl font-black italic text-white uppercase tracking-tighter">Grow Your Business <span className="text-cyan-400">with AI</span></h2>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Join India's fastest growing service network</p>
                    
                    {/* Stepper */}
                    <div className="flex items-center justify-center gap-4 py-8">
                       <div className="flex flex-col items-center gap-2">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${step >= 1 ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-500'}`}>1</div>
                         <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Details</span>
                       </div>
                       <div className={`h-[1px] w-12 ${step === 2 ? 'bg-cyan-500' : 'bg-slate-800'}`} />
                       <div className="flex flex-col items-center gap-2">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${step === 2 ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-500'}`}>2</div>
                         <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Account</span>
                       </div>
                    </div>

                    <h3 className="text-xl font-black text-white uppercase tracking-tight">Partner Registration</h3>
                  </div>
                ) : (
                  <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
                    <button 
                      onClick={() => setMode('login')}
                      className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        mode === 'login' ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'
                      }`}
                    >
                      Login
                    </button>
                    <button 
                      onClick={() => setMode('register')}
                      className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        mode === 'register' ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'
                      }`}
                    >
                      Register
                    </button>
                  </div>
                )}

                <form onSubmit={handleAuth} className="space-y-5">
                  {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-[10px] font-black uppercase tracking-widest text-center">
                      {error}
                    </div>
                  )}

                  {mode === 'register' && formData.userType === 'technician' && step === 1 ? (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Service Type</label>
                          <select 
                            className="w-full p-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm appearance-none"
                            value={formData.serviceType}
                            onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                          >
                             <option className="bg-slate-900">Select Service</option>
                             <option className="bg-slate-900">AC Installation</option>
                             <option className="bg-slate-900">AC Repair</option>
                             <option className="bg-slate-900">AC Service</option>
                             <option className="bg-slate-900">Gas Leak Fix</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Business City</label>
                          <select 
                            className="w-full p-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm appearance-none"
                            value={formData.city}
                            onChange={(e) => setFormData({...formData, city: e.target.value})}
                          >
                             <option className="bg-slate-900">Select City</option>
                             <option className="bg-slate-900">Noida</option>
                             <option className="bg-slate-900">Greater Noida</option>
                             <option className="bg-slate-900">Delhi</option>
                             <option className="bg-slate-900">Gurugram</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5 ">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">WhatsApp Number</label>
                        <div className="flex gap-2">
                           <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-white font-bold text-sm">+91</div>
                           <input 
                              type="tel"
                              placeholder="9876543210"
                              className="flex-1 p-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm"
                              onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                           />
                        </div>
                      </div>

                      <button 
                        type="button"
                        onClick={handleNextStep}
                        className="w-full btn-gradient py-5 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.3em] mt-8"
                      >
                         Continue to Setup <ChevronRight size={18} />
                      </button>
                    </motion.div>
                  ) : (
                    <>
                      {/* Step 2 or Login Flow or Customer Register */}
                      {mode === 'register' && (
                        <div className="grid grid-cols-2 gap-4">
                          {/* Name */}
                          <div className="col-span-2 space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Full Name</label>
                            <div className="relative">
                              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                              <input 
                                required
                                type="text"
                                placeholder="John Doe"
                                className="w-full p-4 pl-12 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm"
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                              />
                            </div>
                          </div>

                          {/* Phone (Only for Customer, Partner has whatsapp already) */}
                          {formData.userType === 'customer' && (
                            <div className="col-span-2 space-y-1.5 text-white">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Mobile</label>
                              <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                                <input 
                                  required
                                  type="tel"
                                  placeholder="9568XXXXXX"
                                  className="w-full p-4 pl-12 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm"
                                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Email */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                          <input 
                            required
                            type="email"
                            placeholder="service@zyphora.air"
                            className="w-full p-4 pl-12 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm"
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                          />
                        </div>
                      </div>

                      {/* Password */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Password</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                          <input 
                            required
                            type={showPass ? "text" : "password"}
                            placeholder="••••••••"
                            className="w-full p-4 pl-12 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm"
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                          />
                          <button 
                            type="button" 
                            onClick={() => setShowPass(!showPass)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                          >
                            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {mode === 'register' && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Confirm Password</label>
                          <input 
                            required
                            type="password"
                            placeholder="••••••••"
                            className="w-full p-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-cyan-500 font-bold transition-all text-sm"
                            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                          />
                        </div>
                      )}

                      <button 
                        disabled={loading}
                        className="w-full btn-gradient py-5 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.3em] mt-4"
                      >
                        {loading ? <Loader2 className="animate-spin" /> : (
                          <>
                            {mode === 'login' ? 'Secure Authentication' : 'Create Elite Account'}
                            <ChevronRight size={18} />
                          </>
                        )}
                      </button>
                    </>
                  )}
                </form>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center px-8">
                    <div className="w-full border-t border-white/5" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-brand-dark px-4 text-slate-600 font-bold uppercase tracking-widest text-[9px]">Or access via</span>
                  </div>
                </div>

                <button 
                  onClick={handleGoogle}
                  className="w-full p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center gap-3 hover:bg-white/10 transition-all text-xs font-black uppercase tracking-widest text-white italic"
                >
                  <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                  Google Integration
                </button>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 space-y-6"
              >
                <div className="w-20 h-20 bg-cyan-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(6,182,212,0.4)]">
                  <CheckCircle2 size={40} className="text-white" />
                </div>
                <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase">Command Ready!</h2>
                <p className="text-slate-400 font-bold max-w-xs mx-auto leading-relaxed">
                  Your elite account is now active. Access assigned bookings immediately.
                </p>
                <button 
                  onClick={onClose}
                  className="btn-gradient w-full py-5 text-xs font-black uppercase tracking-widest italic"
                >
                  Enter Platform
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
