import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  MapPin, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  Package, 
  Star, 
  ChevronRight, 
  Search,
  Bell,
  Settings,
  X,
  CreditCard,
  Phone,
  LayoutDashboard,
  ChevronLeft,
  Download,
  AlertCircle,
  Sparkles,
  Send,
  Loader2
} from 'lucide-react';
import { getMyBookings, getMyNotifications, submitReview } from '../../services/firebaseService';
import { auth } from '../../lib/firebase';
import { BookingTimeline } from './BookingTimeline';
import { toast } from 'react-hot-toast';

export const CustomerDashboard = ({ onClose }: { onClose: () => void }) => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'notifications'>('overview');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [reviewBooking, setReviewBooking] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const handleDownloadInvoice = (booking: any) => {
    toast.success('Generating Invoice PDF...');
    setTimeout(() => {
      toast.success('Download Started');
      // Simulated download
      const invoiceText = `
        ZYPHORA AIR - INVOICE
        Booking ID: ${booking.id}
        Date: ${booking.scheduledAt}
        Service: ${booking.serviceTitle}
        Amount: ₹${booking.totalAmount}
        Customer: ${auth.currentUser?.displayName}
      `;
      const blob = new Blob([invoiceText], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Zyphora_Invoice_${booking.id.slice(0, 8)}.txt`;
      a.click();
    }, 1500);
  };

  const handleSubmitReview = async () => {
    if (!reviewBooking) return;
    setSubmittingReview(true);
    try {
      await submitReview(reviewBooking.id, reviewRating, reviewComment);
      toast.success('Review submitted successfully!');
      setReviewBooking(null);
      setReviewComment('');
    } catch (error) {
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    if (!auth.currentUser) return;

    const unsubBookings = getMyBookings((data) => {
      setBookings(data.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds));
      setLoading(false);
    });

    const unsubNotifs = getMyNotifications(auth.currentUser.uid, (data) => {
      setNotifications(data.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds));
    });

    return () => {
      unsubBookings();
      unsubNotifs();
    };
  }, []);

  const activeBooking = bookings.find(b => ['pending', 'confirmed', 'on_the_way', 'in_progress'].includes(b.status));

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
    >
      <div className="w-full max-w-7xl bg-slate-50 rounded-[3rem] overflow-hidden flex flex-col h-[90vh] shadow-2xl relative border-8 border-white/5">
        
        {/* Navigation Sidebar (Desktop) */}
        <div className="flex h-full">
          <div className="w-24 md:w-64 bg-slate-900 flex flex-col items-center py-8 gap-8 border-r border-white/5">
            <div className="w-12 h-12 bg-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-400/20 mb-8">
              <LayoutDashboard className="text-slate-900" />
            </div>
            
            <nav className="flex flex-col gap-4 w-full px-4">
              {[
                { id: 'overview', icon: <User />, label: 'Profile' },
                { id: 'bookings', icon: <Package />, label: 'Bookings' },
                { id: 'notifications', icon: <Bell />, label: 'Updates' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
                    activeTab === item.id 
                      ? 'bg-white/10 text-cyan-400 shadow-xl' 
                      : 'text-slate-500 hover:text-white'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="hidden md:block font-black uppercase tracking-widest text-[10px]">{item.label}</span>
                </button>
              ))}
            </nav>

            <button 
              onClick={onClose}
              className="mt-auto p-4 text-slate-500 hover:text-white transition-all mb-4"
            >
              <X size={24} />
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-12">
            <header className="flex justify-between items-center mb-12">
              <div>
                <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter italic uppercase">Welcome back,</h2>
                <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs mt-2">{auth.currentUser?.displayName || 'Customer'}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right hidden md:block">
                  <div className="text-xs font-black uppercase tracking-widest text-slate-400">Total Bookings</div>
                  <div className="text-xl font-black text-slate-900">{bookings.length}</div>
                </div>
                <img 
                  src={auth.currentUser?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${auth.currentUser?.uid}`} 
                  alt="" 
                  className="w-14 h-14 rounded-2xl border-4 border-white shadow-xl ring-1 ring-slate-100"
                />
              </div>
            </header>

            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                >
                  {/* Active Booking Card */}
                  <div className="lg:col-span-2 space-y-8">
                    {activeBooking ? (
                      <div className="bg-slate-900 rounded-[3rem] p-8 md:p-12 text-white relative overflow-hidden group shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                        
                        <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10">
                          <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/20 text-cyan-400 text-[10px] font-black uppercase tracking-widest mb-6">
                              <Clock size={12} /> Live Service Tracker
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter mb-2">{activeBooking.serviceTitle}</h3>
                            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-8">Scheduled for: {activeBooking.scheduledAt} • {activeBooking.timeSlot}</p>
                            
                            <div className="flex flex-wrap gap-4">
                              <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                                <MapPin size={16} className="text-cyan-400" />
                                <span className="text-xs font-bold">{activeBooking.customerAddress.slice(0, 30)}...</span>
                              </div>
                              <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                                <CreditCard size={16} className="text-cyan-400" />
                                <span className="text-xs font-bold uppercase">{activeBooking.paymentStatus}</span>
                              </div>
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => setSelectedBooking(activeBooking)}
                            className="w-full md:w-auto px-8 py-5 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-cyan-400 transition-all shadow-xl active:scale-95"
                          >
                            Track Live Progress
                          </button>
                        </div>

                        <div className="mt-12 flex items-center justify-between px-2">
                          {['pending', 'confirmed', 'on_the_way', 'in_progress', 'completed'].map((step, i) => {
                            const statuses = ['pending', 'confirmed', 'on_the_way', 'in_progress', 'completed'];
                            const currentIdx = statuses.indexOf(activeBooking.status);
                            const isActive = i <= currentIdx;
                            
                            return (
                              <div key={step} className="flex flex-col items-center gap-3 relative flex-1">
                                {i !== 0 && (
                                  <div className={`absolute right-1/2 top-4 w-full h-[2px] -translate-y-1/2 -z-10 ${isActive ? 'bg-cyan-400' : 'bg-white/10'}`} />
                                )}
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-1000 ${
                                  isActive ? 'bg-cyan-400 text-slate-900 ring-4 ring-cyan-400/20' : 'bg-white/10 text-white/30'
                                }`}>
                                  {isActive ? <CheckCircle2 size={16} /> : i + 1}
                                </div>
                                <span className={`text-[8px] font-black uppercase tracking-tighter ${isActive ? 'text-cyan-400' : 'text-slate-500'}`}>{step.replace('_', ' ')}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white rounded-[3rem] p-12 text-center border-2 border-dashed border-slate-100">
                        <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                          <Package className="text-slate-300" size={40} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 uppercase italic">No Active Bookings</h3>
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2 mb-8">Ready for a fresh cooling experience?</p>
                        <button 
                          onClick={onClose}
                          className="btn-gradient px-10 py-5 text-xs font-black uppercase tracking-widest"
                        >
                          Book a Service Now
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
                            <Star size={24} />
                          </div>
                          <h4 className="font-black text-slate-900 uppercase italic">Loyalty Rewards</h4>
                        </div>
                        <div className="text-4xl font-black text-slate-900 mb-2">450 <span className="text-xs text-slate-400 uppercase tracking-widest ml-1">Points</span></div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Earn 50 more points for a free checkup!</p>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="w-3/4 h-full bg-amber-500 rounded-full" />
                        </div>
                      </div>
                      
                      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                            <Bell size={24} />
                          </div>
                          <h4 className="font-black text-slate-900 uppercase italic">Latest Alerts</h4>
                        </div>
                        <div className="space-y-4">
                          {notifications.slice(0, 2).map((n) => (
                            <div key={n.id} className="flex gap-4 group">
                              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 shrink-0" />
                              <div>
                                <p className="text-xs font-black text-slate-900 group-hover:text-blue-600 transition-colors">{n.title}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{n.message.slice(0, 30)}...</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Profile Card */}
                  <div className="bg-white rounded-[3.5rem] p-8 border border-slate-100 shadow-2xl h-fit sticky top-0">
                    <div className="text-center mb-8 pb-8 border-b border-slate-100">
                      <div className="relative inline-block mb-6">
                        <img 
                          src={auth.currentUser?.photoURL || ''} 
                          alt="" 
                          className="w-24 h-24 rounded-[2rem] border-4 border-white shadow-2xl relative z-10" 
                        />
                        <div className="absolute inset-0 bg-cyan-400 rounded-[2rem] rotate-6 scale-105" />
                      </div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">{auth.currentUser?.displayName}</h3>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">{auth.currentUser?.email}</p>
                    </div>

                    <div className="space-y-4">
                      {[
                        { icon: <User size={18} />, label: 'Personal Information' },
                        { icon: <MapPin size={18} />, label: 'Saved Addresses' },
                        { icon: <CreditCard size={18} />, label: 'Payment Methods' },
                        { icon: <Settings size={18} />, label: 'Account Settings' }
                      ].map((item, i) => (
                        <button 
                          key={i}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-all group text-slate-600 hover:text-slate-900"
                        >
                          <div className="text-slate-300 group-hover:text-cyan-400 transition-colors uppercase italic font-black">
                            {item.icon}
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                          <ChevronRight className="ml-auto opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all" size={16} />
                        </button>
                      ))}
                    </div>

                    <div className="mt-8 p-6 bg-slate-950 rounded-3xl text-white">
                      <p className="text-[8px] font-black uppercase tracking-[0.3em] text-white/40 mb-2">Need Assistance?</p>
                      <button className="flex items-center gap-3 w-full group">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-cyan-400 group-hover:text-slate-900 transition-all">
                          <Phone size={18} />
                        </div>
                        <div className="text-left">
                          <div className="text-[10px] font-black uppercase tracking-widest">Priority Support</div>
                          <div className="text-xs font-bold text-cyan-400">+91 95683 77210</div>
                        </div>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'bookings' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row gap-6 mb-8 items-center justify-between">
                    <h3 className="text-3xl font-black italic uppercase tracking-tighter">Your Booking History</h3>
                    <div className="relative w-full md:w-96">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        placeholder="Search service, ID, status..."
                        className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white border border-slate-200 outline-none focus:border-slate-900 transition-all font-bold text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {bookings.map((booking) => (
                      <motion.div 
                        key={booking.id}
                        layoutId={booking.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all group"
                      >
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h4 className="text-xl font-black text-slate-900 uppercase italic group-hover:text-cyan-500 transition-colors">{booking.serviceTitle}</h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">ID: {booking.id.slice(0, 8)}</p>
                          </div>
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            booking.status === 'completed' ? 'bg-green-100 text-green-600' :
                            booking.status === 'pending' ? 'bg-amber-100 text-amber-600' :
                            'bg-blue-100 text-blue-600'
                          }`}>
                            {booking.status.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="space-y-3 mb-8">
                          <div className="flex items-center gap-3 text-slate-500">
                            <Calendar size={16} />
                            <span className="text-xs font-bold">{booking.scheduledAt}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-500">
                            <Clock size={16} />
                            <span className="text-xs font-bold">{booking.timeSlot}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                          <div className="text-2xl font-black text-slate-900 tracking-tighter italic">₹{booking.totalAmount}</div>
                          <div className="flex gap-2">
                             {booking.status === 'completed' && !booking.hasReview && (
                               <button 
                                 onClick={() => setReviewBooking(booking)}
                                 className="bg-amber-100 text-amber-600 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-200 transition-all flex items-center gap-2"
                               >
                                 <Star size={14} fill="currentColor" /> Review
                               </button>
                             )}
                             {booking.status === 'completed' && (
                               <button 
                                 onClick={() => handleDownloadInvoice(booking)}
                                 className="bg-slate-100 text-slate-600 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center gap-2"
                               >
                                 <Download size={14} /> PDF
                               </button>
                             )}
                             <button 
                               onClick={() => setSelectedBooking(booking)}
                               className="bg-slate-900 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan-500 hover:text-slate-900 transition-all shadow-lg active:scale-95"
                             >
                               Details
                             </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="max-w-3xl mx-auto"
                >
                  <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-slate-100">
                    <div className="flex items-center justify-between mb-10">
                      <h3 className="text-3xl font-black italic uppercase tracking-tighter">Activity Stream</h3>
                      <button className="text-[10px] font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors">Mark all as read</button>
                    </div>
                    
                    <div className="space-y-8">
                      {notifications.length > 0 ? (
                        notifications.map((n, i) => (
                          <div key={n.id} className="flex gap-6 relative group">
                            {i !== notifications.length - 1 && (
                              <div className="absolute left-6 top-12 bottom-[-2rem] w-px bg-slate-100" />
                            )}
                            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center shrink-0 border border-slate-100 group-hover:border-cyan-400 group-hover:bg-cyan-50 group-hover:text-cyan-600 transition-all">
                              <Bell size={20} />
                            </div>
                            <div className="pt-1">
                              <div className="flex items-center gap-3 mb-1">
                                <h4 className="font-black text-slate-900 uppercase italic text-sm">{n.title}</h4>
                                <span className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em]">{new Date(n.createdAt?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="text-slate-500 text-xs font-bold leading-relaxed">{n.message}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12">
                          <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No updates yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Detailed Timeline Backdrop */}
        <AnimatePresence>
          {selectedBooking && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[150] bg-slate-950/40 backdrop-blur-md flex items-center justify-end"
            >
              <motion.div 
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="w-full max-w-2xl h-full bg-slate-50 shadow-2xl border-l-8 border-slate-900/10 overflow-y-auto"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                  <div>
                    <button 
                      onClick={() => setSelectedBooking(null)}
                      className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-all mb-1"
                    >
                      <ChevronLeft size={14} /> Back to Dashboard
                    </button>
                    <h3 className="text-xl font-black text-slate-900 italic uppercase">Service Timeline</h3>
                  </div>
                  <button onClick={() => setSelectedBooking(null)} className="p-2 hover:bg-slate-100 rounded-full">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-8">
                  <BookingTimeline 
                    bookingId={selectedBooking.id} 
                    onClose={() => setSelectedBooking(null)} 
                  />
                  
                  <div className="mt-12 p-10 bg-slate-900 rounded-[3rem] text-white text-center">
                    <h4 className="text-xl font-black italic uppercase mb-2">Need Instant Help?</h4>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-8 text-white/50">Direct line to our service dispatcher</p>
                    <a 
                      href={`tel:+919568377210`}
                      className="inline-flex items-center gap-4 bg-white text-slate-900 px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-cyan-400 transition-all shadow-2xl active:scale-95"
                    >
                      <Phone size={18} /> Call Dispatcher
                    </a>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Review Modal */}
        <AnimatePresence>
          {reviewBooking && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[200] bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-[3rem] w-full max-w-md p-10 shadow-2xl overflow-hidden relative"
              >
                <div className="absolute top-0 left-0 w-full h-2 bg-amber-400" />
                <button 
                  onClick={() => setReviewBooking(null)}
                  className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full"
                >
                  <X size={20} />
                </button>

                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-100">
                    <Sparkles size={32} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase italic">Rate Your Experience</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Review for {reviewBooking.serviceTitle}</p>
                </div>

                <div className="flex justify-center gap-3 mb-8">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                      key={star} 
                      onClick={() => setReviewRating(star)}
                      className={`transition-all duration-300 ${reviewRating >= star ? 'text-amber-500 scale-110' : 'text-slate-200'}`}
                    >
                      <Star size={32} fill={reviewRating >= star ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>

                <textarea 
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience (technician behavior, cooling quality, etc.)"
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-slate-900 outline-none transition-all font-bold text-sm min-h-[120px] resize-none mb-8"
                />

                <button 
                  disabled={submittingReview || !reviewComment}
                  onClick={handleSubmitReview}
                  className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 shadow-xl"
                >
                  {submittingReview ? <Loader2 className="animate-spin" /> : <><Send size={18} /> Publish Review</>}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
