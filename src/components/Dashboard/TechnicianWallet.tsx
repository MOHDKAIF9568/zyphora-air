import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  ShieldCheck, 
  CreditCard,
  TrendingUp,
  History,
  AlertCircle,
  FileText
} from 'lucide-react';
import { getTransactions, getTechnicianProfile } from '../../services/firebaseService';
import { auth } from '../../lib/firebase';
import { Transaction, Technician } from '../../types';

export const TechnicianWallet = () => {
  const [profile, setProfile] = useState<Technician | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    // Get Profile
    getTechnicianProfile(auth.currentUser.uid).then((data: any) => {
      setProfile(data);
    });

    // Get Transactions
    const unsubscribe = getTransactions(auth.currentUser.uid, (data) => {
      setTransactions(data);
      setLoading(false);
    });

    return () => unsubscribe?.();
  }, []);

  if (loading) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Wallet Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-slate-900 rounded-[2.5rem] p-8 md:p-10 text-white relative overflow-hidden shadow-2xl">
          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[100px] -mr-32 -mt-32 rounded-full" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 blur-[80px] -ml-24 -mb-24 rounded-full" />

          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/10">
                <Wallet className="text-cyan-400" size={24} />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/40">Available Balance</h3>
                <div className="text-5xl font-black tracking-tighter text-white">₹{profile?.walletBalance || 0}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 border-t border-white/10 pt-10">
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2">Total Earnings</h4>
                <div className="text-2xl font-black text-white">₹{profile?.earningsTotal || 0}</div>
              </div>
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2">Commission Rate</h4>
                <div className="text-2xl font-black text-cyan-400">{profile?.commissionRate || 15}%</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex flex-col justify-between group">
          <div className="mb-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Quick Actions</h3>
            <div className="space-y-4">
              <button disabled className="w-full py-4 px-6 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-between hover:bg-slate-800 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">
                Request Withdrawal
                <ArrowUpRight size={16} />
              </button>
              <button className="w-full py-4 px-6 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-between hover:bg-slate-200 transition-all active:scale-[0.98]">
                Download Statement
                <FileText size={16} />
              </button>
            </div>
          </div>
          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex gap-3">
            <AlertCircle className="text-blue-500 shrink-0" size={18} />
            <p className="text-[10px] font-bold text-blue-700 leading-normal">Withdrawals are processed every Tuesday and Friday.</p>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <History size={16} />
            Transaction History
          </h3>
          <button className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-700">View All</button>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden p-4">
          {transactions.length === 0 ? (
            <div className="py-20 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <History className="text-slate-200" size={32} />
              </div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">No transactions recorded yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-5 rounded-3xl hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      tx.type === 'earning' ? 'bg-green-100 text-green-600' : 
                      tx.type === 'withdrawal' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {tx.type === 'earning' ? <TrendingUp size={20} /> : <ArrowUpRight size={20} />}
                    </div>
                    <div>
                      <div className="font-black text-slate-900 capitalize tracking-tight">{tx.type}</div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-widest font-black">
                        {tx.bookingId ? `Job: #${tx.bookingId.slice(0, 8)}` : 'Bank Withdrawal'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-black text-lg ${tx.type === 'earning' ? 'text-slate-900' : 'text-slate-400'}`}>
                      {tx.type === 'earning' ? '+' : '-'} ₹{tx.amount}
                    </div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-widest font-black">
                      {tx.timestamp?.seconds ? new Date(tx.timestamp.seconds * 1000).toLocaleDateString() : 'Pending'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* KYC Status Banner */}
      {profile?.kycStatus !== 'verified' && (
        <div className="bg-amber-50 rounded-[2rem] p-8 border border-amber-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h4 className="text-lg font-black text-amber-900 italic tracking-tighter">KYC Verification Required</h4>
              <p className="text-xs font-bold text-amber-700/70 uppercase tracking-widest">Complete your profile to unlock all features</p>
            </div>
          </div>
          <button className="px-8 py-4 bg-amber-900 text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-amber-800 transition-all active:scale-95 shadow-xl shadow-amber-900/10">
            Submit Documents
          </button>
        </div>
      )}
    </div>
  );
};
