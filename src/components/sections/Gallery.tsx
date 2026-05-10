import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowUpRight, Play, Camera } from 'lucide-react';

const ITEMS = [
  {
    type: 'image',
    url: 'https://images.unsplash.com/photo-1590483734724-383b853b237d?auto=format&fit=crop&q=80&w=800',
    title: 'High Pressure Water Jet Clean',
    tag: 'Liquid Force'
  },
  {
    type: 'before-after',
    url1: 'https://images.unsplash.com/photo-1590486803833-ffc6f0861f3c?auto=format&fit=crop&q=80&w=400',
    url2: 'https://images.unsplash.com/photo-1590483734724-383b853b237d?auto=format&fit=crop&q=80&w=400',
    title: 'Anti-Bacterial Coil Foam Wash',
    tag: 'Sanitization Result'
  },
  {
    type: 'image',
    url: 'https://images.unsplash.com/photo-1621259182978-fbf9ad1326a3?auto=format&fit=crop&q=80&w=800',
    title: 'Precision Gas Pressure Test',
    tag: 'Technical Diagnostic'
  },
  {
    type: 'before-after',
    url1: 'https://images.unsplash.com/photo-1592861956120-e524fc739696?auto=format&fit=crop&q=80&w=400',
    url2: 'https://images.unsplash.com/photo-1621905252507-b35482cd8d14?auto=format&fit=crop&q=80&w=400',
    title: 'Filter Mesh Restoration',
    tag: 'Signature Result'
  },
  {
    type: 'image',
    url: 'https://images.unsplash.com/photo-1599708145670-af226819a52a?auto=format&fit=crop&q=80&w=800',
    title: 'Expert Split AC Installation',
    tag: 'Precision Fit'
  },
  {
    type: 'image',
    url: 'https://images.unsplash.com/photo-1621905251149-13020683648e?auto=format&fit=crop&q=80&w=800',
    title: 'Outdoor Unit Deep Wash',
    tag: 'Turbo Clean'
  }
];

export const Gallery = () => {
  return (
    <section className="py-32 bg-[#020617] relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-[150px] -mr-96 -mt-96" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] -ml-64 -mb-64" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-20 gap-10">
          <div className="max-w-3xl">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] italic mb-8"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Live From The Field
            </motion.div>
            <h2 className="text-6xl md:text-8xl font-black italic tracking-tighter text-white uppercase leading-[0.85] mb-8">
              Service <br/> <span className="text-gradient">In Action.</span>
            </h2>
            <div className="flex flex-wrap gap-4">
              <div className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
                 <div className="text-2xl font-black text-white italic tracking-tighter">10,000+</div>
                 <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Successful Jobs</div>
              </div>
              <div className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
                 <div className="text-2xl font-black text-white italic tracking-tighter">100%</div>
                 <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Verified Pros</div>
              </div>
            </div>
          </div>
          <div className="lg:max-w-xs text-left lg:text-right">
             <p className="text-slate-400 text-sm font-medium leading-relaxed mb-6">
                Real-time documentation of our high-performance service sessions. 
                Experience the precision that defines Zyphora Air engineering.
             </p>
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-black uppercase tracking-widest">
                <Sparkles size={12} /> Trusted Across Noida & NCR
             </div>
          </div>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
          {ITEMS.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className="relative rounded-[3rem] overflow-hidden group cursor-pointer shadow-2xl border border-white/5 bg-slate-900"
            >
              {item.type === 'video' ? (
                <div className="relative aspect-[4/5]">
                  <video 
                    autoPlay 
                    muted 
                    loop 
                    playsInline 
                    className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105"
                  >
                    <source src={item.url} type="video/mp4" />
                  </video>
                  <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/10 transition-all duration-700" />
                  <div className="absolute top-8 right-8 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white group-hover:bg-cyan-500 group-hover:border-cyan-400 transition-all duration-500">
                    <Play size={24} fill="currentColor" className="ml-1" />
                  </div>
                </div>
              ) : item.type === 'before-after' ? (
                <div className="relative aspect-[4/5] flex">
                  <div className="w-1/2 relative overflow-hidden">
                    <img 
                      src={item.url1} 
                      alt="Before" 
                      className="w-full h-full object-cover grayscale brightness-50 group-hover:brightness-100 transition-all"
                    />
                    <div className="absolute bottom-2 left-2 bg-red-500 text-[6px] font-black uppercase px-2 py-0.5 rounded text-white">Before</div>
                  </div>
                  <div className="w-1/2 relative overflow-hidden border-l-2 border-white/20">
                    <img 
                      src={item.url2} 
                      alt="After" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    />
                    <div className="absolute bottom-2 right-2 bg-green-500 text-[6px] font-black uppercase px-2 py-0.5 rounded text-white">After</div>
                  </div>
                </div>
              ) : (
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img 
                    src={item.url} 
                    alt={item.title} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-transparent transition-all duration-500" />
                </div>
              )}

              {/* Overlay Content */}
              <div className="absolute inset-0 p-8 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="relative z-10">
                  <span className="text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2 block">{item.tag}</span>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-black text-white italic tracking-tighter uppercase">{item.title}</h3>
                    <div className="w-10 h-10 rounded-xl bg-cyan-500 text-white flex items-center justify-center">
                      <ArrowUpRight size={20} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 p-12 glass-dark rounded-[4rem] text-center relative overflow-hidden group">
          <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-cyan-400/5 blur-[120px]" />
          <h3 className="text-4xl font-black italic tracking-tighter text-white uppercase mb-4 italic">Witness Excellence</h3>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-8">Verified service snapshots from real client locations daily</p>
          <button className="px-12 py-5 bg-white text-brand-dark rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:bg-cyan-50 transition-all shadow-2xl hover:-translate-y-1">
            Browse Full Portfolio
          </button>
        </div>
      </div>
    </section>
  );
};
