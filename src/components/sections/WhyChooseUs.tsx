import React from 'react';
import { motion } from 'motion/react';
import { Shield, Clock, Award, Headphones, Wrench, CheckCircle2 } from 'lucide-react';

export const WhyChooseUs = () => {
  const features = [
    { icon: <Shield size={32} />, title: "30-Day Warranty", desc: "Every service is backed by our zero-cost warranty." },
    { icon: <Clock size={32} />, title: "60-Min Arrival", desc: "Fastest doorstep support across Noida & NCR." },
    { icon: <Award size={32} />, title: "Verified Experts", desc: "Rigorous background checks for every technician." },
    { icon: <Headphones size={32} />, title: "24/7 Support", desc: "AI-powered assistance and human help lines." },
    { icon: <Wrench size={32} />, title: "Genuine Parts", desc: "We only use manufacturer-approved spare parts." },
    { icon: <CheckCircle2 size={32} />, title: "Fixed Pricing", desc: "No hidden costs, no surprise visits." }
  ];

  return (
    <section className="py-24 bg-brand-dark overflow-hidden relative">
      {/* Decorative Blur */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-cyan/10 rounded-full blur-[120px]" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-brand-cyan font-bold uppercase tracking-widest text-sm mb-4 block">The Zyphora Advantage</span>
            <h2 className="text-4xl md:text-5xl font-bold font-display text-white mb-8">
              Why Elite Businesses and Homeowners <span className="text-brand-cyan">Trust Us</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((f, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col gap-3 group"
                >
                  <div className="text-brand-cyan group-hover:scale-110 transition-transform duration-300">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <div className="relative z-10 glass-dark p-8 rounded-[40px] border-white/5">
              <img 
                src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=2070&auto=format&fit=crop" 
                alt="Technician working" 
                className="rounded-3xl w-full aspect-square object-cover"
                referrerPolicy="no-referrer"
              />
              
              <div className="absolute -bottom-6 -left-6 glass p-6 rounded-3xl border-none">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    98%
                  </div>
                  <div>
                    <div className="text-sm font-bold text-brand-dark">Customer Satisfaction</div>
                    <div className="text-xs text-slate-500">Based on 12k reviews</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
