import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, MessageSquare, Loader2, CheckCircle2, User, AlertCircle } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { CONTACT } from '../../constants';

export const Contact = () => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        ...formData,
        timestamp: serverTimestamp()
      });
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <span className="text-blue-600 font-black uppercase tracking-[0.3em] text-xs mb-4 block italic">Get in Touch</span>
            <h2 className="text-5xl md:text-7xl font-black font-display tracking-tighter text-brand-dark mb-8 uppercase italic">
              LET'S SOLVE YOUR <br/> <span className="text-blue-600">AC ISSUES.</span>
            </h2>
            
            <div className="space-y-8">
              {[
                { icon: <Phone />, title: "Call for Support", detail: CONTACT.phone, sub: "24/7 Emergency Line" },
                { 
                  icon: <MessageSquare />, 
                  title: "WhatsApp Booking", 
                  detail: CONTACT.phone, 
                  sub: "Instant Response",
                  link: `https://wa.me/91${CONTACT.phone}` 
                },
                { icon: <Mail />, title: "Email Us", detail: CONTACT.email, sub: "Response in 60 mins" },
                { icon: <MapPin />, title: "Office Location", detail: CONTACT.address, sub: "Uttar Pradesh, India" }
              ].map((info, i) => (
                <div key={i} className="flex gap-6 group">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110">
                    {info.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">{info.title}</h4>
                    {info.link ? (
                      <a href={info.link} target="_blank" rel="noreferrer" className="text-xl font-bold text-brand-dark hover:text-blue-600 transition-colors">
                        {info.detail}
                      </a>
                    ) : (
                      <div className="text-xl font-bold text-brand-dark">{info.detail}</div>
                    )}
                    <div className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-1">{info.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-blue-600/5 blur-3xl rounded-full" />
            <div className="relative glass p-10 rounded-[3.5rem] border-slate-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)]">
              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-brand-dark ml-2 flex items-center gap-2">
                        <User size={14} className="text-blue-600" /> Your Name
                      </label>
                      <div className="relative">
                        <input 
                          required
                          type="text" 
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-600 outline-none font-bold transition-all text-brand-dark placeholder:text-slate-300" 
                          placeholder="What should we call you?"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-brand-dark ml-2 flex items-center gap-2">
                        <Mail size={14} className="text-blue-600" /> Email Address
                      </label>
                      <div className="relative">
                        <input 
                          required
                          type="email" 
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-600 outline-none font-bold transition-all text-brand-dark placeholder:text-slate-300" 
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-brand-dark ml-2 flex items-center gap-2">
                      <AlertCircle size={14} className="text-blue-600" /> Subject
                    </label>
                    <input 
                      required
                      type="text" 
                      value={formData.subject}
                      onChange={(e) => setFormData({...formData, subject: e.target.value})}
                      className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-600 outline-none font-bold transition-all text-brand-dark placeholder:text-slate-300" 
                      placeholder="e.g. AC Repair, Gas Leak, AMC Plan"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-brand-dark ml-2 flex items-center gap-2">
                      <MessageSquare size={14} className="text-blue-600" /> Message
                    </label>
                    <textarea 
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      rows={4}
                      className="w-full p-6 bg-white border-2 border-slate-100 rounded-3xl focus:border-blue-600 outline-none font-bold transition-all resize-none text-brand-dark placeholder:text-slate-300" 
                      placeholder="Briefly describe your requirements..."
                    />
                  </div>
                  <button 
                    disabled={loading}
                    className="w-full btn-gradient py-6 flex items-center justify-center gap-3 group disabled:opacity-50 text-base shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : (
                      <>
                        <span className="font-black uppercase tracking-[0.2em]">Send Intelligence Report</span>
                        <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 text-center"
                >
                  <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-500/20">
                    <CheckCircle2 size={40} className="text-white" />
                  </div>
                  <h3 className="text-3xl font-black text-brand-dark mb-4 italic uppercase">Message Received!</h3>
                  <p className="text-slate-500 font-bold mb-8">Our expert team will get back to you within 60 minutes.</p>
                  <button 
                    onClick={() => setSubmitted(false)}
                    className="text-blue-600 font-black uppercase tracking-widest text-xs hover:underline underline-offset-8"
                  >
                    Send another message
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
