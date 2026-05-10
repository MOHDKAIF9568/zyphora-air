import React from 'react';
import { motion } from 'motion/react';
import { SERVICES } from '../../constants';
import * as Icons from 'lucide-react';
import { ArrowUpRight, Star, ShieldCheck, Zap } from 'lucide-react';

export const Services = ({ onBook }: { onBook: (service: any) => void }) => {
  return (
    <section id="services" className="py-24 bg-brand-dark relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] -mr-64 -mt-64" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] -ml-64 -mb-64" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] italic mb-6"
            >
              <Zap size={12} className="fill-current" /> Expert AC Services
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-black font-display tracking-tighter text-white mb-6 leading-[0.9]"
            >
              Professional <br /><span className="text-gradient">Climate Engineering</span>
            </motion.h2>
            <p className="text-slate-400 text-lg leading-relaxed font-medium">
              From precision jet cleaning to advanced circuit diagnostics, 
              we bring industrial-grade expertise to your doorstep in 60 minutes.
            </p>
          </div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem]"
          >
            <div className="flex -space-x-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-black text-white">
                  {['A', 'V', 'R', 'S'][i-1]}
                </div>
              ))}
            </div>
            <div>
              <div className="flex text-yellow-400 mb-1">
                {[1,2,3,4,5].map(i => <Star key={i} size={12} fill="currentColor" />)}
              </div>
              <div className="text-[10px] font-black uppercase text-white tracking-widest">4.9/5 Service Accuracy</div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {SERVICES.map((service, index) => {
            const IconComponent = (Icons as any)[service.icon] || Icons.Box;
            return (
              <motion.div
                key={service.id}
                onClick={() => onBook(service)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group relative rounded-[3rem] bg-white/[0.03] border border-white/5 hover:bg-white/[0.07] transition-all duration-700 overflow-hidden block cursor-pointer flex flex-col h-full shadow-2xl hover:shadow-cyan-500/10"
              >
                {/* Service Image Container */}
                <div className="aspect-[4/5] overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent z-10 opacity-60 group-hover:opacity-40 transition-opacity" />
                  
                  {/* Glass Header Info */}
                  <div className="absolute top-5 left-5 right-5 z-20 flex justify-between items-start">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-cyan-400 flex items-center justify-center shadow-2xl group-hover:bg-cyan-500 group-hover:text-white group-hover:scale-110 transition-all duration-500">
                      <IconComponent size={24} />
                    </div>
                    <div className="px-3 py-1.5 rounded-full bg-slate-950/40 backdrop-blur-md border border-white/10 flex items-center gap-2">
                      <Star size={10} className="text-yellow-400 fill-current" />
                      <span className="text-[10px] font-black text-white">4.8</span>
                    </div>
                  </div>

                  <img 
                    src={service.image} 
                    alt={service.title}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />

                  {/* Service Badge */}
                  <div className="absolute bottom-6 left-6 z-20">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500 text-slate-950 text-[8px] font-black uppercase tracking-wider mb-2">
                       <ShieldCheck size={10} /> Certified Result
                    </div>
                    <h3 className="text-2xl font-black text-white leading-tight tracking-tighter drop-shadow-lg">
                      {service.title}
                    </h3>
                  </div>
                </div>
                
                <div className="p-8 flex-1 flex flex-col">
                  <p className="text-sm text-slate-400 mb-8 leading-relaxed font-medium line-clamp-2">
                    {service.description}
                  </p>
                  
                  <div className="mt-auto flex items-center justify-between pt-6 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-black text-slate-500 tracking-[0.2em] leading-none mb-2 italic">Standard Rate</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-white italic">₹{service.price}</span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Fixed</span>
                      </div>
                    </div>
                    
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-4 rounded-2xl bg-white text-slate-950 text-[10px] font-black uppercase tracking-widest hover:bg-cyan-400 transition-all shadow-xl flex items-center gap-3"
                    >
                      Book <ArrowUpRight size={16} />
                    </motion.button>
                  </div>
                </div>

                {/* Hover Glow */}
                <div className="absolute inset-0 border-2 border-cyan-500/0 group-hover:border-cyan-500/20 transition-all duration-700 pointer-events-none rounded-[3rem]" />
              </motion.div>
            );
          })}
        </div>
        
        {/* Why Urban Company style trust bar */}
        <div className="mt-24 pt-16 border-t border-white/5 grid grid-cols-2 md:grid-cols-4 gap-8">
           {[
             { title: 'Verified Pros', sub: 'BGV Checked', icon: <Icons.UserCheck size={20} /> },
             { title: 'Fixed Prices', sub: 'No Hidden Costs', icon: <Icons.DollarSign size={20} /> },
             { title: 'Tech Tracking', sub: 'Live Map Support', icon: <Icons.MapPin size={20} /> },
             { title: '30D Warranty', sub: 'Insurance Backed', icon: <Icons.Shield size={20} /> },
           ].map((item, i) => (
             <div key={i} className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-cyan-400">
                  {item.icon}
                </div>
                <div>
                   <h4 className="text-sm font-black text-white uppercase tracking-wider">{item.title}</h4>
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{item.sub}</p>
                </div>
             </div>
           ))}
        </div>
      </div>
    </section>
  );
};

