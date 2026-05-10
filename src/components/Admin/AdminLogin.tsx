import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Mail, Lock, ArrowRight, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { auth, db } from '../../lib/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export const AdminLogin = ({ onLoginSuccess }: { onLoginSuccess: () => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Verify if user is admin
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const adminDoc = await getDoc(doc(db, 'admins', user.uid));
      
      if ((userDoc.exists() && userDoc.data().role === 'admin') || adminDoc.exists()) {
        onLoginSuccess();
      } else {
        await auth.signOut();
        setError('Access Denied: You do not have admin privileges.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to login. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email first.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,#0ea5e955,transparent_50%),radial-gradient(circle_at_bottom_left,#4f46e555,transparent_50%)]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden"
      >
        {/* Glow effect */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-400/20 blur-[80px] rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-400/20 blur-[80px] rounded-full" />

        <div className="relative z-10 text-center mb-10">
          <div className="w-20 h-20 bg-slate-900 rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-xl shadow-slate-900/20 border border-white/10">
            <ShieldCheck className="text-cyan-400" size={40} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 italic uppercase tracking-tighter">Command <span className="text-cyan-500">Center</span></h1>
          <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest mt-2">Zyphora Air Infrastructure Portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6 relative z-10">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-xs font-bold italic"
            >
              <AlertCircle size={16} />
              {error}
            </motion.div>
          )}

          {message && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-green-50 border border-green-100 rounded-2xl flex items-center gap-3 text-green-600 text-xs font-bold italic"
            >
              <CheckCircle2 size={16} />
              {message}
            </motion.div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Admin Identity</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-500 transition-colors" size={18} />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@zyphora.air"
                className="w-full pl-12 pr-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-cyan-400 focus:bg-white outline-none transition-all font-bold text-slate-900 text-sm group"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Universal Key</label>
              <button 
                type="button"
                onClick={handleForgotPassword}
                className="text-[10px] font-black text-cyan-600 uppercase tracking-widest hover:text-cyan-500 transition-colors"
              >
                Forgot Key?
              </button>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-500 transition-colors" size={18} />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full pl-12 pr-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-cyan-400 focus:bg-white outline-none transition-all font-bold text-slate-900 text-sm group"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin text-cyan-400" />
                <span className="text-xs">Authenticating...</span>
              </>
            ) : (
              <>
                <span className="text-xs">Authorized Access</span>
                <ArrowRight size={18} className="text-cyan-400" />
              </>
            )}
          </button>
        </form>

        <div className="mt-10 pt-10 border-t border-slate-50 text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            Restricted System • Unauthorized access will be logged <br />
            © 2026 Zyphora Air Infrastructure
          </p>
        </div>
      </motion.div>
    </div>
  );
};
