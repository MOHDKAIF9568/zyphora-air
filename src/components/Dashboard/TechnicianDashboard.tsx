import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Briefcase, 
  Wallet, 
  Star, 
  MapPin, 
  CheckCircle, 
  Clock, 
  Bell, 
  ChevronRight,
  TrendingUp,
  UserCheck,
  X,
  Phone,
  Power,
  Search,
  MessageCircle,
  History,
  FileText
} from 'lucide-react';
import { getAllBookings, updateBookingStatus, getTechnicianProfile, updateTechnicianProfile } from '../../services/firebaseService';
import { Booking, Technician } from '../../types';
import { ChatWindow } from '../common/ChatWindow';
import { TechnicianWallet } from './TechnicianWallet';
import { auth } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export const TechnicianDashboard = ({ onClose }: { onClose: () => void }) => {
  const [isAvailable, setIsAvailable] = useState(true);
  const [liveBookings, setLiveBookings] = useState<Booking[]>([]);
  const [profile, setProfile] = useState<Technician | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [activeChatBooking, setActiveChatBooking] = useState<Booking | null>(null);

  useEffect(() => {
    let unsubscribeSnap: (() => void) | undefined;
    
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        unsubscribeSnap = getAllBookings((data) => {
          setLiveBookings(data.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0)));
        });
        getTechnicianProfile(user.uid).then(data => data && setProfile(data as any));
      } else {
        setLiveBookings([]);
      }
    });

    return () => {
      unsubAuth();
      unsubscribeSnap?.();
    };
  }, []);

  const filteredBookings = liveBookings.filter(booking => 
    booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    booking.serviceTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    booking.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUpdateStatus = async (id: string, status: string, extraData: any = {}) => {
    try {
      await updateBookingStatus(id, status, extraData);
      
      // If completed, update technician wallet (simulation)
      if (status === 'completed' && auth.currentUser) {
        const booking = liveBookings.find(b => b.id === id);
        if (booking) {
          const earnings = booking.totalAmount * 0.85; // 15% commission
          await updateTechnicianProfile(auth.currentUser.uid, {
            walletBalance: (profile?.walletBalance || 0) + earnings,
            earningsTotal: (profile?.earningsTotal || 0) + earnings,
            completedJobs: (profile?.completedJobs || 0) + 1
          });
          // Refresh profile
          getTechnicianProfile(auth.currentUser.uid).then(data => data && setProfile(data as any));
        }
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'confirmed': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'on_the_way': return 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20';
      case 'in_progress': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const stats = [
    { label: "Today's Earnings", val: `₹${liveBookings.filter(b => b.status === 'completed' && b.updatedAt?.seconds > (Date.now()/1000 - 86400)).reduce((sum, b) => sum + b.totalAmount, 0)}`, trend: "+12%", icon: <Wallet className="text-green-500" /> },
    { label: "Active Jobs", val: liveBookings.filter(b => b.status !== 'completed' && b.status !== 'cancelled').length.toString(), trend: "pending", icon: <Briefcase className="text-blue-500" /> },
    { label: "Avg. Rating", val: profile?.rating?.toString() || "5.0", trend: "Top 1%", icon: <Star className="text-yellow-500" /> },
    { label: "Wallet Balance", val: `₹${profile?.walletBalance || 0}`, trend: "Withdraw", icon: <TrendingUp className="text-brand-cyan" /> },
  ];

  const bookings = [
    { id: "ZY-902", service: "Foam Jet AC Service", customer: "Amit Raj", loc: "Sector 45, Noida", time: "11:30 AM", status: "assigned" },
    { id: "ZY-899", service: "Gas Leakage Repair", customer: "Suman K", loc: "Crossing Republik", time: "02:00 PM", status: "pending" },
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-brand-gray h-screen flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-brand-dark text-white p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 bg-brand-cyan rounded flex items-center justify-center text-brand-dark font-bold">Z</div>
          <span className="text-xl font-bold font-display">Zyphora <span className="text-brand-cyan font-thin">Partner</span></span>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { icon: <LayoutDashboard size={20} />, label: "Dashboard" },
            { icon: <Briefcase size={20} />, label: "Jobs" },
            { icon: <Wallet size={20} />, label: "Earnings" },
            { icon: <UserCheck size={20} />, label: "Profile" },
            { icon: <Clock size={20} />, label: "History" },
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={() => setActiveTab(item.label)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                activeTab === item.label ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-white/5 text-slate-400'
              }`}
            >
              {item.icon}
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <button onClick={onClose} className="p-4 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors">
          Exit Dashboard
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-brand-dark font-display">Welcome Back, Rajiv</h1>
            <p className="text-slate-500">You have 2 jobs assigned for today.</p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 glass px-4 py-2 rounded-full">
              <span className="text-xs font-bold text-brand-dark uppercase tracking-wider">Availability</span>
              <button 
                onClick={() => setIsAvailable(!isAvailable)}
                className={`w-12 h-6 rounded-full relative p-1 transition-colors ${isAvailable ? 'bg-green-500' : 'bg-slate-300'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-transform ${isAvailable ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
            <button className="relative w-12 h-12 glass rounded-full flex items-center justify-center text-slate-600">
              <Bell size={20} />
              <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <div className="w-12 h-12 rounded-full border-2 border-white shadow-xl overflow-hidden">
               <img src="https://i.pravatar.cc/150?u=tech" alt="Rajiv" />
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => stat.label.includes('Earnings') && setActiveTab('Earnings')}
              className="glass p-6 rounded-[2.5rem] border-none group hover:bg-white transition-all cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-2xl bg-brand-gray flex items-center justify-center text-xl">
                  {stat.icon}
                </div>
                <div className="text-[10px] font-bold text-green-500 uppercase tracking-widest">{stat.trend}</div>
              </div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</div>
              <div className="text-2xl font-black text-brand-dark font-display">{stat.val}</div>
            </motion.div>
          ))}
        </div>

        {activeTab === 'Earnings' ? (
          <TechnicianWallet />
        ) : (
          /* Content Layout (Original Job Management) */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h3 className="text-2xl font-black text-brand-dark font-display uppercase italic italic tracking-tighter">Live Order Management</h3>
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={16} />
                <input 
                  type="text" 
                  placeholder="Filter jobs..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border-2 border-slate-100 rounded-2xl pl-10 pr-4 py-2 text-sm focus:border-blue-600 outline-none w-full md:w-64 transition-all font-bold"
                />
              </div>
            </div>
            
            {filteredBookings.length === 0 ? (
              <div className="glass p-12 rounded-[3rem] text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="text-slate-400" />
                </div>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                  {searchQuery ? 'No matching results' : 'No orders in queue'}
                </p>
              </div>
            ) : (
              filteredBookings.map((booking, i) => (
                <motion.div 
                  key={booking.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass p-8 rounded-[3rem] border-white relative overflow-hidden group hover:shadow-2xl transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-6 relative z-10">
                    <div className="w-16 h-16 rounded-3xl bg-blue-600 text-white flex items-center justify-center shadow-xl shadow-blue-600/20">
                      <Power size={32} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(booking.status)}`}>
                          {booking.status.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          ID: #{booking.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                      <h4 className="text-xl font-black text-brand-dark tracking-tight mb-2 italic">
                        {booking.serviceTitle} <span className="text-blue-600">({booking.acType})</span>
                      </h4>
                      <div className="flex items-center gap-4 text-slate-500 font-bold uppercase tracking-widest text-[10px]">
                        <div className="flex items-center gap-1">
                          <UserCheck size={14} className="text-blue-500" />
                          {booking.customerName}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin size={14} className="text-blue-500" />
                          {booking.customerAddress?.slice(0, 30)}...
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {booking.status === 'pending' && (
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                          className="px-6 py-4 rounded-2xl bg-brand-dark text-white font-black uppercase tracking-widest text-xs hover:bg-blue-600 transition-all shadow-xl"
                        >
                          Accept Job
                        </button>
                      )}
                      {booking.status === 'confirmed' && (
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, 'on_the_way')}
                          className="px-6 py-4 rounded-2xl bg-cyan-500 text-white font-black uppercase tracking-widest text-xs hover:bg-cyan-400 transition-all shadow-xl"
                        >
                          Start Trip
                        </button>
                      )}
                      {booking.status === 'on_the_way' && (
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, 'in_progress')}
                          className="px-6 py-4 rounded-2xl bg-purple-600 text-white font-black uppercase tracking-widest text-xs hover:bg-purple-500 transition-all shadow-xl"
                        >
                          Begin Service
                        </button>
                      )}
                      {booking.status === 'in_progress' && (
                        <button 
                          onClick={() => handleUpdateStatus(booking.id, 'completed', { paymentStatus: 'paid' })}
                          className="px-6 py-4 rounded-2xl bg-green-500 text-white font-black uppercase tracking-widest text-xs hover:bg-green-400 transition-all shadow-xl"
                        >
                          Finish & Bill
                        </button>
                      )}
                      <button 
                        onClick={() => setActiveChatBooking(booking)}
                        className="w-14 h-14 rounded-2xl glass hover:bg-blue-50 hover:text-blue-600 text-slate-400 transition-all flex items-center justify-center border-slate-100"
                      >
                        <MessageCircle size={20} />
                      </button>
                      <button className="w-14 h-14 rounded-2xl glass hover:bg-red-50 hover:text-red-500 text-slate-400 transition-all flex items-center justify-center border-slate-100">
                        <Phone size={20} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-bold text-brand-dark font-display">Market Hotspots</h3>
            <div className="glass p-8 rounded-[2.5rem] bg-gradient-to-br from-blue-600/10 to-brand-cyan/10">
              <div className="space-y-4">
                {[
                  { area: "Sector 62", demand: "High", color: "text-red-500" },
                  { area: "Indirapuram", demand: "Medium", color: "text-orange-500" },
                  { area: "Sector 18", demand: "Surge", color: "text-blue-500" },
                ].map(spot => (
                  <div key={spot.area} className="flex items-center justify-between">
                    <span className="text-sm font-bold text-brand-dark">{spot.area}</span>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${spot.color}`}>{spot.demand}</span>
                  </div>
                ))}
              </div>
              <hr className="my-6 border-white/20" />
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                Tip: Move to Sector 18 to unlock 1.5x surge pricing now.
              </p>
            </div>
            
            <div className="glass p-8 rounded-[2.5rem]">
              <h4 className="font-bold text-brand-dark mb-4 text-sm">Performance Rating</h4>
              <div className="flex items-end gap-2 mb-4">
                <span className="text-4xl font-black text-brand-dark font-display">4.92</span>
                <span className="text-xs text-slate-400 mb-1">/ 5.0</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="w-[98%] h-full bg-blue-600 rounded-full" />
              </div>
              <p className="mt-4 text-[10px] text-slate-500 font-bold uppercase tracking-widest">You are in the top 2% of Noida Partners.</p>
            </div>
          </div>
        </div>
      )}

        {/* Profile Tab */}
        {activeTab === 'Profile' && (
          <div className="space-y-8 max-w-2xl">
            <h3 className="text-2xl font-black text-brand-dark font-display uppercase italic tracking-tighter">My Expert Profile</h3>
            <div className="glass p-8 rounded-[3rem] space-y-8">
               <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-white shadow-2xl">
                    <img src="https://i.pravatar.cc/150?u=tech" alt="Profile" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-brand-dark italic">Rajiv Sharma</h4>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Master Technician • Noida Sector 45</p>
                    <div className="flex gap-2 mt-2">
                       {['Split AC', 'Casette AC', 'Gas Filling'].map(tag => (
                         <span key={tag} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">{tag}</span>
                       ))}
                    </div>
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Total Experience</p>
                    <p className="text-sm font-black text-brand-dark">8+ Years</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Identity Status</p>
                    <p className="text-sm font-black text-brand-dark text-green-500">Verified Partner</p>
                  </div>
               </div>
               <button className="w-full py-4 border-2 border-slate-100 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all">
                  Edit Profile Details
               </button>
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'History' && (
          <div className="space-y-8">
            <h3 className="text-2xl font-black text-brand-dark font-display uppercase italic tracking-tighter">Service History</h3>
            <div className="space-y-4">
              {liveBookings.filter(b => b.status === 'completed').length === 0 ? (
                <div className="glass p-12 rounded-[3rem] text-center">
                  <History className="mx-auto text-slate-300 mb-4" />
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No completed jobs yet</p>
                </div>
              ) : (
                liveBookings.filter(b => b.status === 'completed').map((booking, i) => (
                  <div key={i} className="glass p-6 rounded-3xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                        <FileText className="text-slate-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-brand-dark uppercase tracking-tight">{booking.serviceTitle}</h4>
                        <p className="text-[10px] text-slate-500 font-bold tracking-widest">{new Date(booking.updatedAt?.seconds * 1000).toLocaleDateString()} • {booking.customerName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-green-500">₹{booking.totalAmount}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Payout Sent</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeChatBooking && (
          <ChatWindow 
            bookingId={activeChatBooking.id} 
            recipientName={activeChatBooking.customerName} 
            onClose={() => setActiveChatBooking(null)} 
          />
        )}
      </main>
    </div>
  );
};
