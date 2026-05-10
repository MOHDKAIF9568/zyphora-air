import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Package, 
  TrendingUp, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  X, 
  Search, 
  Filter,
  DollarSign,
  Briefcase,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  Settings,
  CreditCard,
  History,
  Layout,
  Bell,
  Plus,
  Trash2,
  Lock,
  Unlock,
  MessageSquare,
  BarChart3,
  Globe,
  LogOut,
  Bot,
  Star,
  Edit2,
  Phone,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { db, auth } from '../../lib/firebase';
import { 
  getAllBookings, 
  getAllUsers, 
  updateBookingStatus, 
  updateTechnicianProfile, 
  createNotification, 
  assignTechnicianToBooking,
  getAllTransactions,
  getPaymentSettings,
  updatePaymentSetting,
  getAllServicesRealtime,
  updateServiceDetails,
  deleteService,
  getContentSettings,
  updateContentSetting,
  broadcastNotification,
  blockUser,
  getAISettings,
  updateAISettings,
  getReviewsRealtime
} from '../../services/firebaseService';
import { Booking, Technician } from '../../types';
import { toast } from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';

export const AdminPanel = ({ onClose }: { onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'users' | 'services' | 'revenue' | 'cms' | 'notifications' | 'ai' | 'reviews'>('dashboard');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [paymentSettings, setPaymentSettings] = useState<any[]>([]);
  const [contentSettings, setContentSettings] = useState<any[]>([]);
  const [allReviews, setAllReviews] = useState<any[]>([]);
  const [aiSettings, setAiSettings] = useState<any>({
    basePrompt: '',
    voiceGreeting: '',
    enableDiagnostics: true,
    autoCallOnBooking: false
  });
  const [aiCalls, setAiCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [assigningBooking, setAssigningBooking] = useState<Booking | null>(null);
  const [editingService, setEditingService] = useState<any>(null);
  const [editingCMS, setEditingCMS] = useState<any>(null);
  const [revenueSubTab, setRevenueSubTab] = useState<'overview' | 'transactions' | 'settings'>('overview');
  
  // CMS state
  const [editingContent, setEditingContent] = useState<any | null>(null);
  
  // Notification state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifRole, setNotifRole] = useState<'all' | 'customer' | 'technician'>('all');

  useEffect(() => {
    const unsubBookings = getAllBookings((data) => {
      setBookings(data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
      setLoading(false);
    });

    const unsubTransactions = getAllTransactions((data) => {
      setTransactions(data);
    });

    const unsubSettings = getPaymentSettings((data) => {
      setPaymentSettings(data);
    });

    const unsubServices = getAllServicesRealtime((data) => {
      setServices(data);
    });

    const unsubContent = getContentSettings((data) => {
      setContentSettings(data);
    });

    const unsubAI = getAISettings((data) => {
      setAiSettings(data);
    });

    const unsubReviews = getReviewsRealtime((data) => {
      setAllReviews(data);
    });

    const initUsers = async () => {
      const data = await getAllUsers();
      setUsers(data);
    };
    initUsers();

    return () => {
      unsubBookings?.();
      unsubTransactions?.();
      unsubSettings?.();
      unsubServices?.();
      unsubContent?.();
      unsubAI?.();
      unsubReviews?.();
    };
  }, []);

  const handleUpdateAISettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateAISettings(aiSettings);
      toast.success('AI Core Re-calibrated Successfully');
    } catch (error) {
      toast.error('AI Core Update Failed');
    }
  };

  const stats = [
    { title: "Total Bookings", value: bookings.length, icon: <Package className="text-blue-500" />, trend: "+12%" },
    { title: "New Jobs", value: bookings.filter(b => !b.technicianId).length, icon: <AlertCircle className="text-red-500" />, trend: "Immediate" },
    { title: "Active Techs", value: users.filter(u => u.status === 'online').length, icon: <Users className="text-green-500" />, trend: "85%" },
    { title: "Total Revenue", value: `₹${bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0)}`, icon: <TrendingUp className="text-purple-500" />, trend: "+24%" },
  ];

  const handleApproveKYC = async (userId: string) => {
    await updateTechnicianProfile(userId, { kycStatus: 'verified' });
    await createNotification(userId, "Account Verified", "Your KYC has been approved. You can now accept jobs!");
    const updatedUsers = await getAllUsers();
    setUsers(updatedUsers);
  };

  const handleAssignTech = async (techId: string, techName: string) => {
    if (!assigningBooking) return;
    
    await assignTechnicianToBooking(assigningBooking.id, techId, techName);
    await createNotification(techId, "New Job Assigned", `Admin assigned you to: ${assigningBooking.serviceTitle}`);
    await createNotification(assigningBooking.customerId, "Technician Assigned", `We've assigned ${techName} for your ${assigningBooking.serviceTitle} request.`);
    
    setAssigningBooking(null);
  };

  const filteredBookings = bookings.filter(b => 
    b.serviceTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
    >
      <div className="w-full max-w-7xl bg-white rounded-[2.5rem] overflow-hidden flex flex-col h-[90vh] shadow-2xl relative border-8 border-slate-900/5">
        {/* Header */}
        <div className="bg-slate-900 p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-cyan-500 rounded-xl flex items-center justify-center text-slate-900 shadow-lg shadow-cyan-500/20">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h2 className="text-white font-black uppercase tracking-tighter text-2xl">Control Center</h2>
              <p className="text-cyan-400 text-[10px] uppercase tracking-widest font-bold">Admin Privileges Authorized</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={async () => {
                await auth.signOut();
                onClose();
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest"
            >
              <LogOut size={16} /> Logout
            </button>
            <button 
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/5 text-white/40 flex items-center justify-center hover:bg-white/10 hover:text-white transition-all active:scale-90"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            {stats.map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm group hover:shadow-xl transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center transition-transform group-hover:scale-110">
                    {stat.icon}
                  </div>
                  <span className={`text-[10px] font-black px-2 py-1 rounded-full ${i === 3 ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
                    {stat.trend}
                  </span>
                </div>
                <h3 className="text-slate-400 text-[10px] uppercase tracking-widest font-black mb-1">{stat.title}</h3>
                <div className="text-2xl font-black text-slate-900 tracking-tighter">{stat.value}</div>
              </motion.div>
            ))}
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mb-8 bg-slate-200/50 p-1.5 rounded-2xl w-full overflow-x-auto no-scrollbar">
            {[
              { id: 'dashboard', label: 'Stats', icon: <BarChart3 size={16} /> },
              { id: 'bookings', label: 'Jobs', icon: <Package size={16} /> },
              { id: 'services', label: 'Settings', icon: <Settings size={16} /> },
              { id: 'users', label: 'Partners', icon: <Users size={16} /> },
              { id: 'revenue', label: 'Finance', icon: <DollarSign size={16} /> },
              { id: 'ai', label: 'AI Config', icon: <Bot size={16} /> },
              { id: 'reviews', label: 'Reviews', icon: <Star size={16} /> },
              { id: 'cms', label: 'Website', icon: <Globe size={16} /> },
              { id: 'notifications', label: 'Broads', icon: <Bell size={16} /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all shrink-0 ${
                  activeTab === tab.id 
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="min-h-[400px]"
            >
              {activeTab === 'dashboard' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Chart */}
                    <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <div className="flex justify-between items-center mb-8">
                        <div>
                          <h3 className="text-xl font-black text-slate-900 italic uppercase">Revenue Analytics</h3>
                          <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Performance Metrics</p>
                        </div>
                        <div className="flex gap-2">
                          <span className="flex items-center gap-2 text-[10px] font-black uppercase"><div className="w-2 h-2 rounded-full bg-cyan-400" /> Revenue</span>
                          <span className="flex items-center gap-2 text-[10px] font-black uppercase"><div className="w-2 h-2 rounded-full bg-slate-200" /> Jobs</span>
                        </div>
                      </div>
                      <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={[
                            { name: 'Week 1', revenue: 45000, jobs: 120 },
                            { name: 'Week 2', revenue: 52000, jobs: 150 },
                            { name: 'Week 3', revenue: 48000, jobs: 140 },
                            { name: 'Week 4', revenue: 61000, jobs: 180 },
                          ]}>
                            <defs>
                              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                            <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)', fontWeight: 900 }} />
                            <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Secondary Pie Chart */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <h3 className="text-xl font-black text-slate-900 italic uppercase mb-8 text-center">Service Split</h3>
                      <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'Repair', value: 45 },
                                { name: 'Service', value: 35 },
                                { name: 'Install', value: 20 },
                              ]}
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              <Cell fill="#06b6d4" />
                              <Cell fill="#3b82f6" />
                              <Cell fill="#6366f1" />
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-4 mt-4">
                        {[
                          { label: 'AC Repair', val: '45%', color: 'bg-cyan-400' },
                          { label: 'Maintenance', val: '35%', color: 'bg-blue-500' },
                          { label: 'Installation', val: '20%', color: 'bg-indigo-500' }
                        ].map((s, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${s.color}`} />
                              <span className="text-[10px] font-black uppercase text-slate-500">{s.label}</span>
                            </div>
                            <span className="font-black text-slate-900">{s.val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'bookings' && (
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        placeholder="Search jobs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-bold text-slate-900"
                      />
                    </div>
                  </div>
                  <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] uppercase tracking-widest font-black text-slate-400">
                          <th className="px-6 py-4">Job Info</th>
                          <th className="px-6 py-4">Customer</th>
                          <th className="px-6 py-4">Technician</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bookings.filter(b => b.customerName?.toLowerCase().includes(searchTerm.toLowerCase())).map((booking) => (
                           <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors group text-sm">
                            <td className="px-6 py-5">
                              <div className="font-black text-slate-900">{booking.serviceTitle}</div>
                              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Ref: {booking.id.slice(0, 8)}</div>
                            </td>
                            <td className="px-6 py-5">
                              <div className="font-bold text-slate-800">{booking.customerName}</div>
                              <div className="text-xs text-slate-500">{booking.customerPhone}</div>
                            </td>
                            <td className="px-6 py-5">
                              {booking.technicianName || 'Unassigned'}
                            </td>
                            <td className="px-6 py-5">
                               <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                booking.status === 'completed' ? 'bg-green-100 text-green-600' :
                                booking.status === 'pending' ? 'bg-amber-100 text-amber-600' :
                                'bg-blue-100 text-blue-600'
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-6 py-5 text-right font-black">₹{booking.totalAmount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'services' && (
                <div className="space-y-6">
                   <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 italic uppercase">Service Library</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Manage offerings & pricing</p>
                    </div>
                    <button 
                      onClick={() => setEditingService({ title: '', price: 0, description: '', category: 'service', icon: 'zap' })}
                      className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                    >
                      <Plus size={16} className="text-cyan-400" /> Add New Service
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service) => (
                      <div key={service.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm group hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                             <Package size={24} />
                          </div>
                          <div className="flex gap-2">
                             <button 
                              onClick={() => setEditingService(service)}
                              className="p-2 text-slate-400 hover:text-cyan-500 transition-colors"
                             >
                                <Edit2 size={16} />
                             </button>
                             <button 
                              onClick={async () => {
                                if(confirm('Delete this service?')) {
                                  await deleteService(service.id);
                                  toast.success('Service removed');
                                }
                              }}
                              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                        </div>
                        <h4 className="text-lg font-black text-slate-900 mb-1">{service.title}</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">{service.category}</p>
                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                          <div className="text-xl font-black text-slate-900 italic">₹{service.price}</div>
                          <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${service.isActive !== false ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                            {service.isActive !== false ? 'Active' : 'Hidden'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="max-w-4xl mx-auto space-y-8 pb-12">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 italic uppercase">AI Neural Core Settings</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Configure Chat & Voice Assistant Behavior</p>
                    </div>
                    <button 
                      onClick={handleUpdateAISettings}
                      className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                    >
                      Apply Neural Changes
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-cyan-500/10 text-cyan-600 rounded-2xl flex items-center justify-center">
                          <MessageSquare size={24} />
                        </div>
                        <h4 className="font-black text-slate-900 uppercase italic">Chat Bot Personality</h4>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Prompt</label>
                          <textarea 
                            rows={4}
                            value={aiSettings.basePrompt}
                            onChange={(e) => setAiSettings({...aiSettings, basePrompt: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 font-medium text-xs focus:ring-2 focus:ring-cyan-400 outline-none transition-all"
                            placeholder="e.g. You are a helpful AC service assistant..."
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-slate-600 uppercase">Enable Diagnostic Mode</span>
                          <button 
                            onClick={() => setAiSettings({...aiSettings, enableDiagnostics: !aiSettings.enableDiagnostics})}
                            className={`w-10 h-5 rounded-full relative transition-colors ${aiSettings.enableDiagnostics ? 'bg-cyan-400' : 'bg-slate-200'}`}
                          >
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${aiSettings.enableDiagnostics ? 'right-1' : 'left-1'}`} />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-blue-500/10 text-blue-600 rounded-2xl flex items-center justify-center">
                          <Phone size={24} />
                        </div>
                        <h4 className="font-black text-slate-900 uppercase italic">Voice Call Protocol</h4>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Greeting Script</label>
                          <textarea 
                            rows={4}
                            value={aiSettings.voiceGreeting}
                            onChange={(e) => setAiSettings({...aiSettings, voiceGreeting: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 font-medium text-xs focus:ring-2 focus:ring-cyan-400 outline-none transition-all"
                            placeholder="e.g. Hello, thanks for calling Zyphora Air..."
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-slate-600 uppercase">Auto-Call on Booking</span>
                          <button 
                            onClick={() => setAiSettings({...aiSettings, autoCallOnBooking: !aiSettings.autoCallOnBooking})}
                            className={`w-10 h-5 rounded-full relative transition-colors ${aiSettings.autoCallOnBooking ? 'bg-cyan-400' : 'bg-slate-200'}`}
                          >
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${aiSettings.autoCallOnBooking ? 'right-1' : 'left-1'}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 md:p-12 rounded-[3.5rem] text-white relative overflow-hidden group border border-white/5 mx-auto max-w-4xl">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] -mr-64 -mt-64 group-hover:bg-cyan-500/20 transition-all duration-1000"></div>
                    <div className="relative z-10 flex flex-col lg:flex-row gap-12">
                      <div className="flex-1 space-y-6">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] italic mb-2">
                           <Sparkles size={12} className="animate-pulse" /> Live Neural Monitor
                        </div>
                        <h3 className="text-4xl font-black italic uppercase tracking-tighter leading-none">AI Call <span className="text-cyan-400">Center</span></h3>
                        <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm">
                          Zyphora AI automatically confirms all new bookings via voice and sends reminder calls 2 hours before the scheduled time.
                        </p>
                        <div className="grid grid-cols-2 gap-4 mt-8">
                          <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                             <div className="text-2xl font-black italic text-cyan-400">100%</div>
                             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Completion Rate</div>
                          </div>
                          <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                             <div className="text-2xl font-black italic text-cyan-400">₹0.08</div>
                             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Avg. Cost/Call</div>
                          </div>
                        </div>
                      </div>

                      <div className="lg:w-[400px] space-y-4">
                        <div className="flex items-center justify-between px-4">
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Live Call Logs</span>
                          <span className="flex items-center gap-2 text-[10px] font-bold text-cyan-400">
                             <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" /> Synchronizing
                          </span>
                        </div>
                        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                          {aiCalls.length > 0 ? aiCalls.map((call, i) => (
                            <motion.div 
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              key={i} 
                              className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:border-cyan-500/30 transition-all flex items-center justify-between"
                            >
                               <div className="flex items-center gap-4">
                                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${call.status === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                     {call.type === 'confirmation' ? <Phone size={18} /> : <AlertCircle size={18} />}
                                  </div>
                                  <div>
                                     <div className="text-xs font-black uppercase tracking-widest">{call.type} Call</div>
                                     <div className="text-[10px] font-bold text-slate-500 italic">ID: #{call.bookingId?.slice(0, 8)}</div>
                                  </div>
                               </div>
                               <div className="text-right">
                                  <div className={`text-[10px] font-black italic uppercase ${call.status === 'success' ? 'text-cyan-400' : 'text-red-400'}`}>
                                     {call.status === 'success' ? 'Verified' : 'Busy'}
                                  </div>
                                  <div className="text-[8px] font-bold text-slate-600">{call.timestamp?.toDate().toLocaleTimeString()}</div>
                               </div>
                            </motion.div>
                          )) : (
                            <div className="py-20 text-center bg-white/5 rounded-2xl border border-dashed border-white/10 italic text-slate-500 text-xs">
                               Waiting for new activities...
                            </div>
                          )}
                        </div>
                        <button className="w-full py-4 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all mt-4 border border-white/5">
                           Export Analytical Report
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                   <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 italic uppercase">Public Testimonials</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Manage customer stories and social proof</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {allReviews.map((review, i) => (
                       <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-4">
                          <div className="flex justify-between items-start">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-black italic">
                                  {review.userName?.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-black text-slate-900 text-sm truncate max-w-[120px]">{review.userName}</div>
                                  <div className="text-[10px] text-slate-400 font-bold uppercase">Job Review</div>
                                </div>
                             </div>
                             <div className="flex text-yellow-500">
                               {[...Array(5)].map((_, idx) => (
                                 <Star key={idx} size={12} fill={idx < review.rating ? "currentColor" : "none"} className={idx < review.rating ? "" : "text-slate-200"} />
                               ))}
                             </div>
                          </div>
                          <p className="text-xs italic text-slate-600 leading-relaxed font-medium">
                            "{review.comment}"
                          </p>
                          <div className="flex gap-2 pt-4 border-t border-slate-50 mt-auto">
                             <button className="flex-1 py-3 bg-cyan-50 text-cyan-600 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-cyan-100 transition-all">Feature in Hero</button>
                             <button className="flex-1 py-3 bg-red-50 text-red-600 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-red-100 transition-all text-center">Archive</button>
                          </div>
                       </div>
                     ))}
                     {allReviews.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
                           <Star className="mx-auto text-slate-200 mb-4" size={48} />
                           <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No verified reviews in database yet</p>
                        </div>
                     )}
                  </div>
                </div>
              )}

              {activeTab === 'cms' && (
                <div className="space-y-8">
                   <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 italic uppercase">Website Interface Control</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Real-time frontend customization</p>
                    </div>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {[
                        { id: 'hero', title: 'Hero Banner', description: 'Modify headline & call to action', icon: <Globe size={20} /> },
                        { id: 'pricing', title: 'Pricing Engine', description: 'Configure dynamic service rates', icon: <DollarSign size={20} /> },
                        { id: 'contact', title: 'Contact Info', description: 'Update branch address & support', icon: <Phone size={20} /> },
                        { id: 'faq', title: 'FAQ System', description: 'Manage frequently asked questions', icon: <MessageSquare size={20} /> },
                        { id: 'brand', title: 'Brand Identity', description: 'Update logo & company typography', icon: <Trash2 size={20} /> },
                        { id: 'security', title: 'Portal Security', description: 'Manage admin access protocols', icon: <ShieldCheck size={20} /> }
                      ].map((section, i) => {
                        const existingData = contentSettings.find(c => c.id === section.id) || { title: section.title };
                        return (
                          <div 
                            key={i} 
                            onClick={() => setEditingCMS(existingData)}
                            className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:border-cyan-400 hover:shadow-xl transition-all cursor-pointer relative overflow-hidden"
                          >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/5 rounded-full blur-2xl translate-x-12 -translate-y-12" />
                            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-6 group-hover:bg-slate-900 group-hover:text-cyan-400 transition-all shadow-inner">
                                {section.icon}
                            </div>
                            <h4 className="text-sm font-black text-slate-900 uppercase italic mb-2">{section.title}</h4>
                            <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mb-6 leading-relaxed">{section.description}</p>
                            <div className="flex items-center gap-2 text-[8px] font-black uppercase text-cyan-600">
                               Configure Section <ChevronRight size={10} />
                            </div>
                          </div>
                        );
                      })}
                   </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="max-w-2xl mx-auto space-y-8">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h3 className="text-2xl font-black text-slate-900 italic uppercase mb-8">Global Broadcast</h3>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Broadcast Title</label>
                        <input 
                          type="text" 
                          value={notifTitle}
                          onChange={(e) => setNotifTitle(e.target.value)}
                          placeholder="What's happening?"
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm focus:outline-none focus:border-cyan-400 transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Detailed Message</label>
                        <textarea 
                          rows={4}
                          value={notifMessage}
                          onChange={(e) => setNotifMessage(e.target.value)}
                          placeholder="Your message to the community..."
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm focus:outline-none focus:border-cyan-400 transition-all resize-none"
                        />
                      </div>
                      <button 
                        onClick={async () => {
                          if (!notifTitle || !notifMessage) return toast.error('Check fields');
                          await broadcastNotification(notifTitle, notifMessage, 'all');
                          toast.success('Broadcast sent!');
                          setNotifTitle('');
                          setNotifMessage('');
                        }}
                        className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95"
                      >
                        Launch Broadcast <Bell size={18} className="text-cyan-400" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {users.map((user) => (
                    <motion.div 
                      key={user.id}
                      className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group"
                    >
                      <div className="absolute top-4 right-4 capitalize text-[10px] font-black px-2 py-1 rounded-full bg-slate-100 text-slate-600">
                        {user.role}
                      </div>

                      <div className="flex gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                          {user.photo ? (
                            <img src={user.photo} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Users className="text-slate-300" size={32} />
                          )}
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-slate-900 leading-tight">{user.name}</h4>
                          <p className="text-xs text-slate-500 font-bold">{user.email}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`w-2 h-2 rounded-full ${user.status === 'online' ? 'bg-green-500' : 'bg-slate-300'}`} />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{user.status}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-3 bg-slate-50 rounded-2xl">
                          <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Jobs</div>
                          <div className="font-black text-slate-900">{user.completedJobs || 0}</div>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-2xl">
                          <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Rating</div>
                          <div className="font-black text-slate-900">★ {user.rating || 'N/A'}</div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {user.isBlocked ? (
                          <button 
                            onClick={() => blockUser(user.id, false)}
                            className="flex-1 py-3 bg-green-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-green-600 transition-all"
                          >
                            Unblock Account
                          </button>
                        ) : (
                          <button 
                            onClick={() => blockUser(user.id, true)}
                            className="flex-1 py-3 bg-red-100 text-red-600 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-red-200 transition-all"
                          >
                            Block Account
                          </button>
                        )}
                        
                        {user.kycStatus === 'pending' && (
                          <button 
                            onClick={() => handleApproveKYC(user.id)}
                            className="flex-1 py-3 bg-cyan-500 text-slate-900 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-cyan-400 transition-all"
                          >
                            Approve KYC
                          </button>
                        )}
                      </div>

                      {user.kycStatus === 'verified' && (
                        <div className="flex items-center justify-center gap-2 py-4 bg-green-50 text-green-600 rounded-2xl font-black uppercase tracking-widest text-[10px]">
                          <ShieldCheck size={14} />
                          Verified Partner
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
              {activeTab === 'revenue' && (
                <div className="space-y-8">
                  {/* Revenue Sub-tabs */}
                  <div className="flex gap-4 border-b border-slate-100 mb-8">
                    {[
                      { id: 'overview', label: 'Overview', icon: <TrendingUp size={14} /> },
                      { id: 'transactions', label: 'History', icon: <History size={14} /> },
                      { id: 'settings', label: 'Settings', icon: <Settings size={14} /> }
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setRevenueSubTab(st.id as any)}
                        className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest transition-all relative ${
                          revenueSubTab === st.id ? 'text-slate-900 border-b-2 border-slate-900' : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {st.icon} {st.label}
                        </div>
                      </button>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    {revenueSubTab === 'overview' && (
                      <motion.div 
                        key="overview"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-8"
                      >
                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                          <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Revenue Growth</h4>
                          <div className="h-64 flex items-end gap-3 px-4">
                            {[40, 70, 45, 90, 65, 80, 100].map((h, i) => (
                              <div key={i} className="flex-1 bg-slate-100 rounded-t-xl relative group">
                                <motion.div 
                                  initial={{ height: 0 }}
                                  animate={{ height: `${h}%` }}
                                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-xl transition-all group-hover:brightness-110"
                                />
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">
                            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                          </div>
                        </div>
                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                          <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Popular Services</h4>
                          <div className="space-y-6">
                            {[
                              { name: "Jet Service", revenue: `₹${bookings.filter(b => b.serviceTitle.includes('Jet')).reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0)}`, share: "45%", color: "bg-blue-600" },
                              { name: "Gas Refill", revenue: `₹${bookings.filter(b => b.serviceTitle.includes('Gas')).reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0)}`, share: "32%", color: "bg-cyan-500" },
                              { name: "Instalation", revenue: `₹${bookings.filter(b => b.serviceTitle.includes('Installation')).reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0)}`, share: "18%", color: "bg-indigo-500" }
                            ].map((s, i) => (
                              <div key={i}>
                                <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-2">
                                  <span>{s.name}</span>
                                  <span className="text-slate-400">{s.revenue}</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div className={`${s.color} h-full rounded-full`} style={{ width: s.share }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {revenueSubTab === 'transactions' && (
                      <motion.div 
                        key="transactions"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden"
                      >
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] uppercase font-black tracking-widest text-slate-400">
                              <th className="px-8 py-4">Transaction ID</th>
                              <th className="px-8 py-4">Status</th>
                              <th className="px-8 py-4">Provider</th>
                              <th className="px-8 py-4 text-right">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {transactions.length > 0 ? transactions.map((tx) => (
                              <tr key={tx.id} className="text-xs hover:bg-slate-50/50 transition-all">
                                <td className="px-8 py-4">
                                  <div className="font-black text-slate-900">{tx.id.slice(0, 12)}...</div>
                                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(tx.timestamp?.seconds * 1000).toLocaleString()}</div>
                                </td>
                                <td className="px-8 py-4">
                                  <span className={`px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                                    tx.status === 'success' || tx.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                  }`}>
                                    {tx.status}
                                  </span>
                                </td>
                                <td className="px-8 py-4 font-black uppercase text-slate-500 italic">
                                  {tx.paymentProvider || 'online'}
                                </td>
                                <td className="px-8 py-4 text-right font-black text-slate-900">
                                  ₹{tx.amount}
                                </td>
                              </tr>
                            )) : (
                              <tr>
                                <td colSpan={4} className="px-8 py-20 text-center">
                                  <p className="text-slate-400 font-black uppercase tracking-widest">No transactions recorded yet</p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </motion.div>
                    )}

                    {revenueSubTab === 'settings' && (
                      <motion.div 
                        key="settings"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-8"
                      >
                        {[
                          { provider: 'stripe', name: 'Stripe', color: 'bg-indigo-600', icon: <CreditCard size={18} /> },
                          { provider: 'razorpay', name: 'Razorpay', color: 'bg-blue-600', icon: <CreditCard size={18} /> }
                        ].map((p) => {
                          const config = paymentSettings.find(s => s.provider === p.provider) || { enabled: false, publicKey: '', secretKey: '', mode: 'test' };
                          
                          return (
                            <div key={p.provider} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                              <div className="flex justify-between items-center mb-8">
                                <div className="flex items-center gap-4">
                                  <div className={`w-12 h-12 ${p.color} text-white rounded-2xl flex items-center justify-center shadow-lg`}>
                                    {p.icon}
                                  </div>
                                  <div>
                                    <h4 className="font-black text-slate-900 uppercase italic">{p.name}</h4>
                                    <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Payment Processor</p>
                                  </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="sr-only peer"
                                    checked={config.enabled}
                                    onChange={(e) => updatePaymentSetting(p.provider, { ...config, enabled: e.target.checked })}
                                  />
                                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                                </label>
                              </div>

                              <div className="space-y-4">
                                <div>
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Publishable Key</label>
                                  <input 
                                    type="password" 
                                    value={config.publicKey || ''}
                                    onChange={(e) => updatePaymentSetting(p.provider, { ...config, publicKey: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 font-mono text-xs focus:outline-none focus:border-cyan-400 transition-all"
                                    placeholder="pk_test_..."
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Secret Key</label>
                                  <input 
                                    type="password" 
                                    value={config.secretKey || ''}
                                    onChange={(e) => updatePaymentSetting(p.provider, { ...config, secretKey: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 font-mono text-xs focus:outline-none focus:border-cyan-400 transition-all"
                                    placeholder="sk_test_..."
                                  />
                                </div>
                                <div className="flex gap-4">
                                  {['test', 'live'].map((mode) => (
                                    <button
                                      key={mode}
                                      onClick={() => updatePaymentSetting(p.provider, { ...config, mode })}
                                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                                        config.mode === mode ? 'bg-slate-900 text-white' : 'bg-transparent text-slate-400 border-slate-100'
                                      }`}
                                    >
                                      {mode} Mode
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-black italic uppercase">Settlement Period</h3>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Next payout scheduled for Monday, May 12th</p>
                    </div>
                    <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-cyan-400 transition-all">
                      Review Payouts
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Technician Assignment Overlay */}
        <AnimatePresence>
          {assigningBooking && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[120] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 italic uppercase">Assign Technician</h3>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">For: {assigningBooking.serviceTitle} ({assigningBooking.customerName})</p>
                  </div>
                  <button onClick={() => setAssigningBooking(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all">
                    <X size={20} />
                  </button>
                </div>
                <div className="p-8 max-h-[50vh] overflow-y-auto space-y-4">
                  {users.filter(u => u.role === 'technician' && u.kycStatus === 'verified').length === 0 ? (
                    <div className="text-center py-10">
                      <Users className="mx-auto text-slate-200 mb-4" size={48} />
                      <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No verified technicians available</p>
                    </div>
                  ) : (
                    users.filter(u => u.role === 'technician' && u.kycStatus === 'verified').map((tech) => (
                      <div 
                        key={tech.id}
                        className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-slate-900 hover:bg-slate-50 transition-all group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden">
                            {tech.photo ? <img src={tech.photo} alt="" className="w-full h-full object-cover" /> : <Users className="text-slate-300" />}
                          </div>
                          <div>
                            <div className="font-black text-slate-900">{tech.name}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`w-2 h-2 rounded-full ${tech.status === 'online' ? 'bg-green-500' : 'bg-slate-300'}`} />
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{tech.status} • {tech.completedJobs || 0} Jobs Done</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleAssignTech(tech.id, tech.name)}
                          className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest group-hover:bg-cyan-500 group-hover:text-slate-900 transition-all opacity-0 group-hover:opacity-100"
                        >
                          Confirm Assignment
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
                  <button 
                    onClick={() => setAssigningBooking(null)}
                    className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Service Edit Modal */}
          {editingService && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[150] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 italic uppercase">{editingService.id ? 'Modify Service' : 'Initialize Service'}</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Configure your enterprise offerings</p>
                  </div>
                  <button onClick={() => setEditingService(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all">
                    <X size={24} />
                  </button>
                </div>
                
                <div className="p-10 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Service Label</label>
                      <input 
                        type="text" 
                        value={editingService.title}
                        onChange={(e) => setEditingService({...editingService, title: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm focus:outline-none focus:border-cyan-400 transition-all"
                        placeholder="e.g. Jet Service"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price (₹)</label>
                      <input 
                        type="number" 
                        value={editingService.price}
                        onChange={(e) => setEditingService({...editingService, price: Number(e.target.value)})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm focus:outline-none focus:border-cyan-400 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                    <textarea 
                      rows={3}
                      value={editingService.description}
                      onChange={(e) => setEditingService({...editingService, description: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm focus:outline-none focus:border-cyan-400 transition-all resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                      <select 
                        value={editingService.category}
                        onChange={(e) => setEditingService({...editingService, category: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm focus:outline-none focus:border-cyan-400 transition-all appearance-none"
                      >
                        <option value="service">Service</option>
                        <option value="repair">Repair</option>
                        <option value="installation">Installation</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setEditingService({...editingService, isActive: true})}
                          className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${editingService.isActive !== false ? 'bg-green-500 text-white border-green-500' : 'bg-transparent text-slate-400 border-slate-100'}`}
                        >
                          Visible
                        </button>
                        <button 
                          onClick={() => setEditingService({...editingService, isActive: false})}
                          className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${editingService.isActive === false ? 'bg-red-500 text-white border-red-500' : 'bg-transparent text-slate-400 border-slate-100'}`}
                        >
                          Hidden
                        </button>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={async () => {
                      if (!editingService.title || !editingService.price) return toast.error('Check required fields');
                      if (editingService.id) {
                        await updateServiceDetails(editingService.id, editingService);
                        toast.success('Service Updated');
                      } else {
                        const newId = editingService.title.toLowerCase().replace(/\s+/g, '-');
                        await updateServiceDetails(newId, editingService);
                        toast.success('Service Added');
                      }
                      setEditingService(null);
                    }}
                    className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl active:scale-95 mt-4"
                  >
                    Confirm Configuration <ArrowRight size={18} className="text-cyan-400" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* CMS Edit Modal */}
          {editingCMS && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[150] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 italic uppercase">Interface Config</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Section: {editingCMS.title}</p>
                  </div>
                  <button onClick={() => setEditingCMS(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all">
                    <X size={24} />
                  </button>
                </div>
                
                <div className="p-10 space-y-6">
                  <div className="space-y-4">
                    {editingCMS.id === 'hero' ? (
                      <>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hero Title</label>
                          <textarea 
                            rows={2}
                            value={editingCMS.mainTitle || ''}
                            onChange={(e) => setEditingCMS({...editingCMS, mainTitle: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm"
                            placeholder="Breathable Perfection..."
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hero Subtitle</label>
                          <textarea 
                            rows={3}
                            value={editingCMS.subTitle || ''}
                            onChange={(e) => setEditingCMS({...editingCMS, subTitle: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 font-bold text-slate-900 text-sm"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="p-12 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                        <Settings className="mx-auto text-slate-300 mb-4 animate-spin-slow" size={48} />
                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest leading-relaxed">
                          This section configuration is currently <br /> being migrated to the new core.
                        </p>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={async () => {
                      await updateContentSetting(editingCMS.id, editingCMS);
                      toast.success('Section Updated Successfully');
                      setEditingCMS(null);
                    }}
                    className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                  >
                    Publish Changes <CheckCircle2 size={18} className="text-cyan-400" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
