import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Star, ShieldCheck, Clock, Zap, ArrowRight, MessageSquare, Bot, Sparkles, TrendingUp } from 'lucide-react';
import { getContentSettings } from '../../services/firebaseService';
import { TrustCounters } from './TrustCounters';

export const Hero = () => {
  const [cmsData, setCmsData] = useState<any>(null);

  useEffect(() => {
    const unsub = getContentSettings((data) => {
      const hero = data.find(c => c.id === 'hero');
      if (hero) setCmsData(hero);
    });
    return () => unsub();
  }, []);

  return (
    <section className="relative min-h-[100vh] pt-32 pb-20 flex flex-col items-center overflow-hidden bg-brand-dark">
      {/* Cinematic Background Video Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-30">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="w-full h-full object-cover scale-110"
        >
          <source 
            src="https://joy1.videvo.net/videvo_files/video/premium/video0229/large_watermarked/28_Air_Conditioner_Service_Repair_02_preview.mp4" 
            type="video/mp4" 
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-brand-dark via-brand-dark/80 to-brand-dark" />
      </div>

      {/* Background Orbs */}
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-100px] left-[-100px] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px]" />

      <div className="max-w-7xl mx-auto px-6 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black uppercase tracking-[0.2em] mb-8 w-fit mx-auto lg:mx-0">
              <Bot size={14} className="animate-bounce" />
              AI-Powered Climate Care
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black font-display leading-[0.9] tracking-tighter mb-8 italic uppercase">
              {cmsData?.mainTitle ? (
                <>
                  {cmsData.mainTitle.split(' ').map((word: string, i: number, arr: string[]) => 
                    i >= arr.length - 2 ? (
                      <span key={i} className="text-gradient"> {word}</span>
                    ) : (
                      <span key={i}> {word}</span>
                    )
                  )}
                </>
              ) : (
                <>Zyphora Air — <br /><span className="text-gradient text-cyan-400">Smart Cooling</span> At Your Doorstep</>
              )}
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl leading-relaxed whitespace-pre-line font-medium opacity-80 mx-auto lg:mx-0">
              {cmsData?.subTitle || "Experience the next generation of climate control. Professional deep cleaning, gas refilling, and high-tech installation with our AI-backed 30-day premium warranty."}
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 mb-16 justify-center lg:justify-start">
              <a href="#pricing" className="px-10 py-5 bg-white text-brand-dark rounded-2xl font-black text-lg hover:bg-cyan-50 transition-all shadow-2xl shadow-cyan-500/5 active:scale-95 w-full sm:w-auto text-center flex items-center justify-center gap-2">
                Book Experience <ArrowRight size={20} className="text-cyan-600" />
              </a>
              <a 
                href="https://wa.me/919568377210?text=Hi Zyphora, I would like to book an AC service." 
                target="_blank"
                rel="noreferrer"
                className="px-10 py-5 bg-slate-900/50 backdrop-blur-md text-white border border-white/10 rounded-2xl font-black text-lg hover:bg-slate-800 transition-all shadow-xl active:scale-95 w-full sm:w-auto text-center flex items-center justify-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                  <MessageSquare size={16} fill="white" />
                </div>
                Support
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-8 justify-center lg:justify-start opacity-60 grayscale hover:grayscale-0 transition-all">
               <div className="flex items-center gap-2">
                 <ShieldCheck className="text-cyan-400" size={20} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-white">ISO Certified</span>
               </div>
               <div className="flex items-center gap-2">
                 <TrendingUp className="text-cyan-400" size={20} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-white">Noida's #1 Startup</span>
               </div>
               <div className="flex items-center gap-2">
                 <Clock className="text-cyan-400" size={20} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-white">45m Response</span>
               </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative hidden lg:block"
          >
            <div className="relative z-10">
              <div className="aspect-[4/5] w-full max-w-[450px] mx-auto rounded-[4rem] overflow-hidden border-[12px] border-white/5 shadow-2xl relative group bg-slate-900">
                <video 
                  autoPlay 
                  muted 
                  loop 
                  playsInline 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                >
                  <source src="https://joy.videvo.net/videvo_files/video/premium/video0229/large_watermarked/33_Air_Conditioner_Service_Repair_07_preview.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent opacity-60" />
                
                {/* Floating AI Agent Tag */}
                <div className="absolute bottom-10 left-10 right-10 glass p-6 rounded-3xl border-white/20 backdrop-blur-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <Sparkles size={24} className="animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-white font-black uppercase tracking-widest text-[10px]">AI Dispatcher</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-1 h-1 rounded-full bg-cyan-400 animate-ping" />
                        <p className="text-[9px] text-slate-400 font-bold uppercase">Assigning nearest expert...</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating elements */}
              <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ repeat: Infinity, duration: 4 }}
                className="absolute -top-12 -right-12 glass p-6 rounded-[2.5rem] shadow-2xl border-white/20 backdrop-blur-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-yellow-400">
                    <Star size={24} fill="currentColor" />
                  </div>
                  <div>
                    <div className="text-lg font-black text-white italic">4.9/5</div>
                    <div className="text-[8px] text-slate-500 uppercase font-black tracking-widest">Noida Rating</div>
                  </div>
                </div>
              </motion.div>
            </div>
            
            {/* Decorative Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-cyan-500/10 blur-[180px] -z-10 rounded-full" />
            <div className="absolute -top-20 -right-20 w-[300px] h-[300px] bg-blue-500/20 blur-[100px] -z-10 rounded-full" />
          </motion.div>
        </div>

        {/* Global Stats Footer */}
        <div className="py-20 border-t border-white/5">
          <TrustCounters />
        </div>
      </div>
    </section>
  );
};
