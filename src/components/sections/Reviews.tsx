import React from 'react';
import { motion } from 'motion/react';
import { Star, Quote, MapPin, CheckCircle2 } from 'lucide-react';
import { REVIEWS } from '../../constants';

export const Reviews = () => {
  return (
    <section id="reviews" className="py-32 bg-brand-dark overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[150px]" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-center mb-24 gap-12 text-center md:text-left">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-widest mb-6">
              Authenticated Experiences
            </div>
            <h2 className="text-5xl md:text-7xl font-black font-display text-white mb-6 uppercase italic leading-none tracking-tighter">
              The <span className="text-gradient">Zyphora</span> Standard
            </h2>
            <p className="text-slate-400 text-lg md:text-xl font-medium max-w-xl opacity-80 leading-relaxed">
              Join 10,000+ happy homeowners across Noida who experience 
              cooling perfection and robotic precision every single day.
            </p>
          </div>
          
          <div className="glass-dark p-8 rounded-[3rem] border-white/5 flex items-center gap-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="text-center relative z-10">
              <div className="text-5xl font-black text-white italic tracking-tighter">4.9</div>
              <div className="flex text-yellow-500 justify-center mt-2">
                {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
              </div>
            </div>
            <div className="w-px h-16 bg-white/10 hidden sm:block relative z-10" />
            <div className="text-xs text-slate-400 font-bold leading-relaxed uppercase tracking-[0.1em] relative z-10">
              Verified Rating <br /> 
              <span className="text-white font-black">15,000+ SERVICE JOBS</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {REVIEWS.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: (i % 6) * 0.1 }}
              viewport={{ once: true }}
              className="glass-dark p-10 rounded-[3rem] relative border-white/5 group hover:border-cyan-500/30 transition-all duration-500 hover:shadow-[0_0_50px_rgba(6,182,212,0.1)]"
            >
              <div className="absolute top-8 right-10 flex items-center gap-1 text-cyan-400/20 group-hover:text-cyan-400/40 transition-colors">
                <Quote size={40} className="italic" />
              </div>
              
              <div className="flex items-center gap-1 text-yellow-500 mb-6">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" />
                ))}
              </div>
              
              <p className="text-slate-300 italic mb-10 relative z-10 leading-relaxed text-lg font-medium">
                "{review.comment}"
              </p>
              
              <div className="flex items-center gap-5 pt-8 border-t border-white/5">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-700 flex items-center justify-center text-white font-black text-xl shadow-lg ring-4 ring-brand-dark">
                    {review.name.charAt(0)}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-cyan-500 rounded-full border-4 border-brand-dark flex items-center justify-center">
                    <CheckCircle2 size={10} className="text-white" />
                  </div>
                </div>
                <div>
                  <h4 className="font-black text-white uppercase tracking-widest text-xs mb-1">{review.name}</h4>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2">
                    <MapPin size={10} className="text-cyan-400" /> {review.location}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
