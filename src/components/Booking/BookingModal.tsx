import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  ChevronLeft,
  Smartphone,
  Map as MapIcon,
  CreditCard,
  Camera,
  Image as ImageIcon,
  Trash2,
  Wind,
  Box,
  Grid,
  ArrowUp
} from 'lucide-react';
import { createBooking, createNotification, logAICall } from '../../services/firebaseService';
import { auth } from '../../lib/firebase';
import { Toaster, toast } from 'react-hot-toast';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: any;
  onSuccess: (bookingId: string) => void;
}

export const BookingModal = ({ isOpen, onClose, service, onSuccess }: BookingModalProps) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    acType: 'split',
    issue: 'general_service',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    scheduledAt: '',
    timeSlot: '',
    notes: '',
    issuePhotos: [] as string[]
  });

  const [uploading, setUploading] = useState(false);

  const issues = [
    { id: 'general_service', label: 'General Service', price: 0 },
    { id: 'not_cooling', label: 'Not Cooling', price: 0 },
    { id: 'gas_leak', label: 'Gas Leakage', price: 0 },
    { id: 'noise_leak', label: 'Abnormal Noise', price: 0 },
    { id: 'water_drip', label: 'Water Dripping', price: 0 },
    { id: 'power_issue', label: 'Power Issue', price: 0 }
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setUploading(true);
    // Simulate real upload delay
    setTimeout(() => {
      const newPhotos = Array.from(files).map((file: File) => URL.createObjectURL(file));
      setFormData(prev => ({ ...prev, issuePhotos: [...prev.issuePhotos, ...newPhotos] }));
      setUploading(false);
      toast.success('Photos attached successfully');
    }, 1500);
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      issuePhotos: prev.issuePhotos.filter((_, i) => i !== index)
    }));
  };

  const slots = [
    "08:00 AM - 10:00 AM",
    "10:00 AM - 12:00 PM",
    "12:00 PM - 02:00 PM",
    "02:00 PM - 04:00 PM",
    "04:00 PM - 06:00 PM",
    "06:00 PM - 08:00 PM"
  ];

  const acTypes = [
    { id: 'split', label: 'Split AC', priceMod: 0, icon: <Wind size={16} /> },
    { id: 'window', label: 'Window AC', priceMod: -200, icon: <Box size={16} /> },
    { id: 'cassette', label: 'Cassette AC', priceMod: 500, icon: <Grid size={16} /> },
    { id: 'tower', label: 'Tower AC', priceMod: 300, icon: <ArrowUp size={16} /> }
  ];

  const selectedAcType = acTypes.find(t => t.id === formData.acType);
  const finalPrice = service.price + (selectedAcType?.priceMod || 0);

  const handleSubmit = async (paymentChoice: 'now' | 'later') => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const bId = await createBooking({
        ...formData,
        serviceId: service.id,
        serviceTitle: service.title,
        customerId: auth.currentUser.uid,
        status: 'pending',
        totalAmount: finalPrice,
        paymentStatus: 'unpaid'
      });
      
      const bookingId = bId || '';

      await createNotification(
        auth.currentUser.uid, 
        "Booking Received", 
        `Your ${service.title} booking (ID: ${bookingId.slice(0, 8)}) is being assigned to a technician.`
      );

      // Trigger AI Call Simulation
      setStep(5);
      
      setTimeout(async () => {
        await logAICall(bookingId, 'confirmation', 'success');
        if (paymentChoice === 'now') {
          window.location.href = `/?payment=success&bookingId=${bookingId}`;
        } else {
          onSuccess(bookingId);
          onClose();
          toast.success("Confirmed via AI Call", {
            icon: '🤖',
            style: { background: '#0f172a', color: '#22d3ee' }
          });
        }
      }, 5000);

    } catch (error) {
      console.error(error);
      toast.error("Booking failed. Please try again.");
      setLoading(false);
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl relative"
      >
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
          <motion.div 
            className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
            initial={{ width: '0%' }}
            animate={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Header */}
        <div className="p-10 pb-6 flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-cyan-400">
               <ShieldCheck size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">{service.title}</h2>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" /> Step {step} of 4: {['Product', 'Schedule', 'Location', 'Checkout'][step-1]}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-2xl transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="px-10 pb-10">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 block">Select AC Category</label>
                  <div className="grid grid-cols-2 gap-3">
                    {acTypes.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setFormData({...formData, acType: type.id})}
                        className={`p-5 rounded-2.5xl border-2 transition-all flex items-center gap-4 ${
                          formData.acType === type.id 
                            ? 'border-slate-900 bg-slate-900 text-white shadow-2xl shadow-slate-900/20' 
                            : 'border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${formData.acType === type.id ? 'bg-cyan-500 text-slate-950' : 'bg-white text-slate-400 border border-slate-100'}`}>
                           {type.icon}
                        </div>
                        <div className="text-left">
                           <div className="font-black text-[13px] uppercase tracking-tighter">{type.label.split(' ')[0]}</div>
                           <div className={`text-[9px] font-bold ${formData.acType === type.id ? 'text-cyan-400' : 'text-slate-400'}`}>
                             {type.priceMod >= 0 ? '+' : ''}₹{type.priceMod}
                           </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                   <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 block">What is the issue?</label>
                   <div className="grid grid-cols-3 gap-2">
                      {issues.map(issue => (
                        <button 
                          key={issue.id}
                          onClick={() => setFormData({...formData, issue: issue.id})}
                          className={`py-3 px-2 rounded-xl text-[9px] font-black uppercase tracking-wider text-center border-2 transition-all ${
                            formData.issue === issue.id 
                            ? 'bg-cyan-500 border-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
                            : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                          }`}
                        >
                          {issue.label}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Your Name</label>
                    <input 
                      type="text"
                      required
                      placeholder="Full Name"
                      value={formData.customerName}
                      onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white outline-none transition-all font-bold text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">Phone</label>
                    <input 
                      type="tel"
                      required
                      placeholder="+91"
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({...formData, customerPhone: e.target.value})}
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white outline-none transition-all font-bold text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block flex items-center gap-2">
                    <Calendar size={14} /> Preferred Date
                  </label>
                  <input 
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.scheduledAt}
                    onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white outline-none transition-all font-bold text-sm"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block flex items-center gap-2">
                    <Clock size={14} /> Choose Time Slot
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot}
                        onClick={() => setFormData({...formData, timeSlot: slot})}
                        className={`px-4 py-3 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all ${
                          formData.timeSlot === slot 
                            ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10' 
                            : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block flex items-center gap-2">
                    <MapPin size={14} /> Full Service Address
                  </label>
                  <textarea 
                    placeholder="House No, Street, Landmark, City..."
                    value={formData.customerAddress}
                    onChange={(e) => setFormData({...formData, customerAddress: e.target.value})}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-slate-900 focus:bg-white outline-none transition-all font-bold text-sm min-h-[80px] resize-none pb-4"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block flex items-center gap-2">
                    <Camera size={14} /> Upload Issue Photos (Optional)
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <label className="w-16 h-16 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-slate-400 transition-all bg-slate-50 relative overflow-hidden group">
                      <input type="file" multiple accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      {uploading ? (
                        <Loader2 size={20} className="text-slate-400 animate-spin" />
                      ) : (
                        <ImageIcon size={20} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                      )}
                    </label>
                    {formData.issuePhotos.map((photo, i) => (
                      <div key={i} className="w-16 h-16 rounded-2xl relative overflow-hidden group">
                        <img src={photo} alt="" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => removePhoto(i)}
                          className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest italic">Help technician diagnose before arrival</p>
                </div>

                <div className="p-6 bg-slate-900 rounded-[2rem] text-white">
                  <div className="flex justify-between items-end mb-4 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Total Amount</p>
                      <h4 className="text-3xl font-black italic tracking-tighter">₹{finalPrice}</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest underline decoration-cyan-400 underline-offset-4">Premium Warranty included</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-white/60 uppercase tracking-widest">
                    <ShieldCheck size={14} className="text-green-400" />
                    30-Day unconditional warranty
                  </div>
                </div>
              </motion.div>
            )}
            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-xl font-black text-slate-950 uppercase italic">Confirm & Pay</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Select your payment method to finalize</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => handleSubmit('now')}
                    className="p-6 rounded-3xl border-2 border-slate-900 bg-white hover:bg-slate-50 transition-all flex items-center gap-4 group"
                  >
                    <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shrink-0">
                      <CreditCard size={24} />
                    </div>
                    <div className="text-left">
                      <div className="font-black text-slate-900 uppercase italic">Pay Now (₹{finalPrice})</div>
                      <div className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest">Instant confirmation + 5% Cashback</div>
                    </div>
                    <ChevronRight className="ml-auto text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </button>

                  <button 
                    onClick={() => handleSubmit('later')}
                    className="p-6 rounded-3xl border-2 border-slate-100 bg-slate-50 hover:bg-slate-100 transition-all flex items-center gap-4 group"
                  >
                    <div className="w-12 h-12 bg-white border border-slate-200 text-slate-400 rounded-2xl flex items-center justify-center shrink-0">
                      <Smartphone size={24} />
                    </div>
                    <div className="text-left">
                      <div className="font-black text-slate-600 uppercase italic">Cash After Service</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pay directly to our expert</div>
                    </div>
                    <ChevronRight className="ml-auto text-slate-400 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            )}
            {step === 5 && (
              <motion.div 
                key="step5"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 flex flex-col items-center text-center"
              >
                <div className="relative mb-8">
                  <div className="w-24 h-24 bg-cyan-500/10 rounded-full flex items-center justify-center animate-ping absolute inset-0" />
                  <div className="w-24 h-24 bg-cyan-500 rounded-full flex items-center justify-center relative z-10 shadow-2xl shadow-cyan-500/50">
                    <Smartphone size={40} className="text-white animate-bounce" />
                  </div>
                </div>
                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter mb-2">AI Confirmation Call</h3>
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest max-w-xs mx-auto">
                  Our Zyphora AI is calling you now to confirm your schedule...
                </p>
                <div className="mt-8 flex gap-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className={`w-2 h-2 rounded-full bg-cyan-500 animate-bounce`} style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 flex gap-4">
            {step > 1 && step < 5 && (
              <button 
                onClick={prevStep}
                className="p-4 bg-slate-100 text-slate-400 rounded-2xl hover:text-slate-900 hover:bg-slate-200 transition-all active:scale-95"
              >
                <ChevronLeft size={24} />
              </button>
            )}
            {step < 3 ? (
              <button 
                disabled={step === 1 ? (!formData.customerName || !formData.customerPhone) : !formData.scheduledAt || !formData.timeSlot}
                onClick={nextStep}
                className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50"
              >
                Continue <ChevronRight size={18} />
              </button>
            ) : step === 3 ? (
              <button 
                disabled={loading || !formData.customerAddress}
                onClick={nextStep}
                className="flex-1 py-5 bg-cyan-500 text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-cyan-400 transition-all active:scale-95 disabled:opacity-50 shadow-xl shadow-cyan-500/20"
              >
                Next: Payment <ChevronRight size={18} />
              </button>
            ) : null}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
