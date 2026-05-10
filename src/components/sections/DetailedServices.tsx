import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Shield, Zap, Wrench } from 'lucide-react';

import { SERVICES } from '../../constants';

const DetailedSection = ({ title, points, image, reverse = false, badge, onBook, icon: Icon }: any) => {
  const service = SERVICES.find(s => s.title === title) || SERVICES[0];

  return (
    <div className={`flex flex-col ${reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-16 py-24`}>
      <motion.div 
        initial={{ opacity: 0, x: reverse ? 100 : -100 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="flex-1"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-widest mb-8">
          {Icon && <Icon size={12} />} {badge}
        </div>
        <h3 className="text-4xl md:text-6xl font-black font-display text-white mb-8 italic uppercase leading-[0.9] tracking-tighter">
          {title.split(' ').map((word: string, i: number, arr: string[]) => 
            i >= arr.length - 1 ? <span key={i} className="text-gradient"> {word}</span> : <span key={i}> {word}</span>
          )}
        </h3>
        <p className="text-slate-400 mb-10 text-lg font-medium opacity-80 leading-relaxed max-w-xl">
          Precision-engineered maintenance that restores your climate control system to factory-grade efficiency.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 mb-12">
          {points.map((pt: string, i: number) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-cyan-500/20 flex items-center justify-center">
                <CheckCircle2 className="text-cyan-400 shrink-0" size={12} />
              </div>
              <span className="text-slate-300 text-xs font-black uppercase tracking-widest leading-tight">{pt}</span>
            </div>
          ))}
        </div>
        <button 
          onClick={() => onBook(service)}
          className="px-10 py-5 bg-white text-brand-dark rounded-2xl font-black uppercase tracking-widest hover:bg-cyan-50 transition-all shadow-xl active:scale-95"
        >
          Initialize Service
        </button>
      </motion.div>
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="flex-1 w-full"
      >
        <div className="relative group">
          <div className="absolute inset-0 bg-cyan-400/20 rounded-[4rem] blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <div className="relative z-10 rounded-[4rem] overflow-hidden border-[12px] border-white/5 shadow-2xl">
            <img 
              src={image} 
              alt={title} 
              className="w-full aspect-[4/5] object-cover transition-transform duration-1000 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent opacity-60" />
            
            {/* Visual Label */}
            <div className="absolute top-8 right-8 glass-dark px-4 py-2 rounded-2xl border-white/10 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Live Monitoring</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export const DetailedServices = ({ onBook }: { onBook: (service: any) => void }) => {
  return (
    <section className="py-24 bg-brand-dark relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[200px]" />

      <div className="max-w-7xl mx-auto px-6">
        <DetailedSection 
          badge="Signature Clean"
          icon={Zap}
          title="Foam & Power Jet AC Service"
          points={[
            "Indoor Unit Deep Wash", "Outdoor Unit Jet Spray", "Coil & Filter Sanitation", 
            "Drain Tray Purifying", "Gas Pressure Mapping", "Efficiency Restoration",
            "Anti-Bacterial Treatment", "Robotic Precision"
          ]}
          onBook={onBook}
          image="https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&q=80&w=1200"
        />
        
        <DetailedSection 
          badge="Relentless Support"
          icon={Shield}
          title="AC Gas Refilling System"
          reverse
          onBook={onBook}
          points={[
            "Relentless Leak Testing", "Nitrogen Pressure Check", "Capillary Replacement",
            "Compressor Optimization", "Fan Motor Tuning", "Genuine Gas Refill",
            "30-Day Zero Leak Warranty", "Verified Technicians"
          ]}
          image="https://images.unsplash.com/photo-1631544498394-061793540026?auto=format&fit=crop&q=80&w=1200"
        />

        <DetailedSection 
          badge="Surgical Installation"
          icon={CheckCircle2}
          title="Professional AC Installation"
          onBook={onBook}
          points={[
            "Precision Wall Mounting", "Outdoor Stage Setup", "Shielded Piping",
            "Electrical Load Balancing", "Drain Pipe Alignment", "System Calibration",
            "Vacuum Dehydration", "Performance Validation"
          ]}
          image="https://images.unsplash.com/photo-1599708145670-af226819a52a?auto=format&fit=crop&q=80&w=1200"
        />
      </div>
    </section>
  );
};
