import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  Users, 
  Settings, 
  Bell, 
  Search, 
  Calendar,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Shield,
  Star,
  DollarSign,
  Sparkles
} from 'lucide-react';
import { getAllBookings } from '../../services/firebaseService';
import { Booking, ChatMessage } from '../../types';
import { db } from '../../lib/firebase';
import { collection, query, limit, onSnapshot, orderBy } from 'firebase/firestore';

export const AdminDashboard = ({ onClose }: { onClose: () => void }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [recentChats, setRecentChats] = useState<ChatMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Analytics');

  useEffect(() => {
    const unsubscribe = getAllBookings(setBookings);
    
    // Simulate/Subscribe to AI logs (using a chats collection)
    const chatsQ = query(collection(db, 'chats'), orderBy('timestamp', 'desc'), limit(10));
    const unsubscribeChats = onSnapshot(chatsQ, (snap) => {
      setRecentChats(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)));
    }, (err) => console.error("Chat sync error:", err));

    return () => {
      unsubscribe?.();
      unsubscribeChats();
    };
  }, []);

  const filteredBookings = bookings.filter(booking => 
    booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    booking.serviceTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    booking.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalRevenue = bookings.reduce((acc, curr) => acc + (curr.paymentStatus === 'paid' ? curr.totalAmount : 0), 0);
  
  const stats = [
    { label: 'Total Revenue', value: `₹${totalRevenue}`, icon: <DollarSign />, trend: '+12.5%' },
    { label: 'Total Bookings', value: bookings.length, icon: <Calendar />, trend: '+8.2%' },
    { label: 'Active Techs', value: '24', icon: <Users />, trend: '98% uptime' },
    { label: 'System Health', value: '100%', icon: <Shield />, trend: 'Stable' },
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-[#0A0A0A] text-white flex flex-col font-sans overflow-hidden">
      {/* Top Header */}
      <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-slate-950/50 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-cyan-500 rounded-xl flex items-center justify-center font-black text-xl italic italic">Z</div>
          <h1 className="text-xl font-black uppercase tracking-widest italic tracking-tighter">Command <span className="text-cyan-400">Center</span></h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="relative group hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search bookings..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-cyan-500 outline-none w-64 transition-all"
            />
          </div>
          <button className="relative p-2 text-slate-400">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-cyan-500 rounded-full" />
          </button>
          <button onClick={onClose} className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">
            Exit
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-20 lg:w-64 border-r border-white/5 p-4 flex flex-col gap-2">
          {[
            { icon: <BarChart3 />, label: 'Analytics' },
            { icon: <Calendar />, label: 'Bookings' },
            { icon: <Users />, label: 'Technicians' },
            { icon: <Star />, label: 'Reviews' },
            { icon: <Settings />, label: 'Settings' }
          ].map((item, i) => (
            <button 
              key={i}
              onClick={() => setActiveTab(item.label)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                activeTab === item.label ? 'bg-cyan-500 text-white shadow-xl shadow-cyan-500/20' : 'text-slate-500 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="hidden lg:block font-black uppercase tracking-widest text-xs">{item.label}</span>
            </button>
          ))}
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-10 bg-gradient-to-br from-slate-950 to-black">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {stats.map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass p-6 rounded-[2.5rem] border-white/5 bg-white/5 relative overflow-hidden"
              >
                {i === 3 && <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />}
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center text-cyan-400 shadow-xl">
                    {stat.icon}
                  </div>
                  <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">{stat.trend}</span>
                </div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</div>
                <div className="text-3xl font-black text-white italic tracking-tighter">{stat.value}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
            <div className="xl:col-span-2 space-y-12">
               <div>
                 <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black italic tracking-tighter uppercase underline decoration-cyan-500/50 underline-offset-8">AI Mission Logs</h2>
                  <button className="text-xs font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">Live Transcripts <Sparkles size={14} /></button>
                </div>
                
                <div className="space-y-4">
                  {recentChats.map((chat, i) => (
                    <div key={chat.id} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-4 group">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black italic ${chat.type === 'ai' ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                        {chat.type === 'ai' ? 'AI' : 'US'}
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] text-slate-400 mb-0.5 uppercase tracking-widest font-black">
                          {chat.type === 'ai' ? 'Zyphora AI' : 'Customer'} • {chat.timestamp?.seconds ? new Date(chat.timestamp.seconds * 1000).toLocaleTimeString() : 'Recent'}
                        </p>
                        <p className="text-xs text-white font-medium">{chat.text}</p>
                      </div>
                    </div>
                  ))}
                  {recentChats.length === 0 && (
                     <div className="p-8 text-center glass rounded-3xl text-slate-500 font-bold uppercase tracking-widest text-[10px]">
                        Waiting for live AI interactions...
                     </div>
                  )}
                </div>
               </div>

               <div>
                 <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-black italic tracking-tighter uppercase underline decoration-cyan-500/50 underline-offset-8">Active Operations</h2>
                  <button className="text-xs font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">View All <ArrowUpRight size={14} /></button>
                </div>
                
                <div className="space-y-4">
                  {(searchQuery ? filteredBookings : bookings.slice(0, 5)).map((booking) => (
                    <div key={booking.id} className="p-6 bg-white/5 border border-white/5 rounded-3xl flex items-center gap-6 group hover:bg-white/10 transition-all">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-xs font-black text-white italic">
                        #{booking.id.slice(0, 3)}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-black text-white uppercase tracking-wider">{booking.serviceTitle}</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{booking.customerName} • {booking.acType} AC</div>
                      </div>
                      <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5 ${
                        booking.status === 'completed' ? 'bg-green-500/10 text-green-500' : 
                        booking.status === 'cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-cyan-500/10 text-cyan-400'
                      }`}>
                        {booking.status}
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-white">₹{booking.totalAmount}</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{booking.paymentStatus}</div>
                      </div>
                    </div>
                  ))}
                </div>
               </div>
            </div>

            <div className="space-y-10">
              <div className="glass p-8 rounded-[3rem] bg-cyan-500/10 border-cyan-500/20">
                <h3 className="text-xl font-black italic tracking-tighter mb-4 text-cyan-400 uppercase">System Status</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle size={16} className="text-green-500" />
                      <span className="text-xs font-bold uppercase tracking-widest">Database</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-black">99.9% Up</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle size={16} className="text-green-500" />
                      <span className="text-xs font-bold uppercase tracking-widest">Messaging</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-black">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AlertCircle size={16} className="text-yellow-500" />
                      <span className="text-xs font-bold uppercase tracking-widest">Wait Times</span>
                    </div>
                    <span className="text-[10px] text-yellow-500 font-black">+4.2m Avg</span>
                  </div>
                </div>
              </div>

              <div className="glass p-8 rounded-[3rem] bg-blue-600/10 border-blue-600/20">
                <h3 className="text-xl font-black italic tracking-tighter mb-4 text-blue-400 uppercase">Top Performers</h3>
                <div className="space-y-4">
                  {[
                    { name: 'Rajiv S.', rating: '4.95', jobs: 142 },
                    { name: 'Amit K.', rating: '4.88', jobs: 118 },
                    { name: 'Sahil V.', rating: '4.85', jobs: 94 },
                  ].map((p, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-900 border border-white/10" />
                        <span className="text-sm font-bold">{p.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-black text-cyan-400 tracking-widest">{p.rating}★</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest">{p.jobs} Jobs</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
