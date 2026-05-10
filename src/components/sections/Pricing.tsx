import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Tag, Check, ArrowRight, Loader2 } from 'lucide-react';
import { SERVICES } from '../../constants';
import { auth, signInWithGoogle } from '../../lib/firebase';
import { BookingModal } from '../Booking/BookingModal';

export const Pricing = ({ onBook }: { onBook: (service: any) => void }) => {
  return (
    <section id="pricing" className="py-24 bg-brand-dark relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black uppercase tracking-[0.2em] mb-4"
          >
            Transparent Pricing
          </motion.div>
          <h2 className="text-5xl md:text-7xl font-black font-display tracking-tighter text-white mb-4">No Hidden <span className="text-gradient">Costs</span></h2>
          <p className="text-slate-400 text-lg">Premium services with professional outcomes. Fixed rates, high quality.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-white">
          {SERVICES.filter(s => s.category === 'service').map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-10 rounded-[3rem] border transition-all duration-500 ${
                i === 1 
                  ? 'bg-blue-600 border-white/20 shadow-2xl scale-105 z-10' 
                  : 'bg-white/5 border-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-black mb-2">{service.title}</h3>
                  <p className={`text-sm font-medium ${i === 1 ? 'text-blue-100' : 'text-slate-400'}`}>{service.description}</p>
                </div>
                <div className={`p-3 rounded-2xl ${i === 1 ? 'bg-white/20' : 'bg-slate-900 border border-white/10'}`}>
                  <Tag size={24} />
                </div>
              </div>

              <div className="mb-8">
                <span className="text-5xl font-black">₹{service.price}</span>
                <span className={`text-sm ml-2 font-bold ${i === 1 ? 'text-blue-100' : 'text-slate-500'}`}>/ unit</span>
              </div>

              <ul className="mb-10 space-y-4">
                {['Deep Clean', 'Performance Test', '30-Day Warranty'].map((item, j) => (
                  <li key={j} className={`flex items-center gap-3 text-sm font-bold ${i === 1 ? 'text-white' : 'text-slate-300'}`}>
                    <Check size={18} className={i === 1 ? 'text-blue-200' : 'text-cyan-400'} />
                    {item}
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => onBook(service)}
                className={`w-full py-5 rounded-[2rem] font-black uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-2 group/btn ${
                  i === 1 ? 'bg-white text-blue-600 hover:bg-cyan-50 shadow-xl' : 'bg-slate-900 text-white border border-white/10 hover:bg-slate-800'
                }`}
              >
                <>
                  Book Now
                  <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                </>
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 p-12 glass rounded-[4rem]">
          <h3 className="text-3xl font-black text-white mb-10 text-center tracking-tight">Standard Repair Rates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-6">
            {SERVICES.filter(s => s.category !== 'service').map((repair, i) => (
              <div key={i} className="flex items-center justify-between py-4 border-b border-white/5 group hover:bg-white/5 transition-colors px-4 rounded-2xl">
                <span className="text-slate-300 font-bold uppercase tracking-wider text-xs">{repair.title}</span>
                <button 
                  onClick={() => onBook(repair)}
                  className="font-black text-white hover:text-cyan-400 transition-colors text-lg"
                >
                  ₹{repair.price}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-16 bg-white/5 border border-white/5 rounded-[4rem] p-12 text-center relative overflow-hidden backdrop-blur-sm">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
          <h3 className="text-3xl font-black text-white italic tracking-tighter mb-4">READY TO COOL DOWN?</h3>
          <p className="text-slate-400 font-bold mb-8 uppercase tracking-widest text-xs">Priority support available for 24/7 emergencies</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button 
              onClick={() => {
                const firstService = SERVICES.find(s => s.category === 'service');
                if (firstService) onBook(firstService);
              }}
              className="btn-gradient px-12 py-5 text-sm uppercase tracking-[0.3em] font-black italic w-full sm:w-auto"
            >
              Schedule Fast Track Service
            </button>
            <a 
              href="https://wa.me/919568377210?text=Hi Zyphora, I want to book a service." 
              target="_blank"
              rel="noreferrer"
              className="px-12 py-5 bg-green-500 text-white rounded-full font-black text-sm uppercase tracking-[0.2em] hover:bg-green-600 transition-all active:scale-95 w-full sm:w-auto text-center flex items-center justify-center gap-2"
            >
              Book on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

