import React from 'react';
import { motion } from 'motion/react';
import { Facebook, Twitter, Instagram, Linkedin, Send, Phone, Mail, Clock } from 'lucide-react';
import { CONTACT } from '../../constants';

export const Footer = ({ onPartnerWithUs }: { onPartnerWithUs?: () => void }) => {
  const categories = [
    "AC Service", "AC Repair", "AC Installation", "Gas Refill", "PCB Repair", "Anti-Rust Coating"
  ];

  return (
    <footer className="bg-brand-dark pt-24 pb-12 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-brand-cyan rounded flex items-center justify-center text-brand-dark font-bold">Z</div>
              <span className="text-2xl font-bold font-display text-white">Zyphora <span className="text-brand-cyan">Air</span></span>
            </div>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              India's most trusted elite AC service platform. Providing professional doorstep maintenance and repair services with a touch of luxury.
            </p>
            <div className="flex gap-4">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <button key={i} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-brand-cyan hover:text-brand-dark transition-all">
                  <Icon size={20} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">Categories</h4>
            <ul className="space-y-4">
              {categories.map(cat => (
                <li key={cat}>
                  <a href="#" className="text-slate-400 hover:text-brand-cyan transition-colors text-sm">{cat}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">Contact Us</h4>
            <ul className="space-y-6">
              <li className="flex items-center gap-4 text-slate-400">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                  <Phone size={18} />
                </div>
                <div className="text-sm">
                  <div className="text-white font-bold">{CONTACT.phone}</div>
                  <span>Mon-Sun, 8am-8pm</span>
                </div>
              </li>
              <li className="flex items-center gap-4 text-slate-400">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                  <Mail size={18} />
                </div>
                <div className="text-sm">
                  <div className="text-white font-bold">{CONTACT.email}</div>
                  <span>Quick Response Guaranteed</span>
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">Serving In</h4>
            <div className="flex flex-wrap gap-2">
              {["Noida", "Greater Noida", "Delhi NCR", "Gurgaon", "Ghaziabad", "Indirapuram"].map(city => (
                <span key={city} className="px-3 py-1.5 bg-white/5 rounded-lg text-slate-400 text-xs">
                  {city}
                </span>
              ))}
            </div>
            <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-brand-cyan/20 to-blue-600/20 border border-white/5">
              <h5 className="text-white font-bold text-sm mb-2">Join our technician network</h5>
              <p className="text-slate-400 text-[10px] mb-4">Earn more with India's fastest growing AC platform.</p>
              <button 
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  onPartnerWithUs?.();
                }}
                className="text-[10px] font-bold uppercase tracking-widest text-brand-cyan hover:underline"
              >
                Apply as Partner →
              </button>
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-xs text-center">
          <div>© 2026 Zyphora Air Technologies Pvt Ltd. All rights reserved.</div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-brand-cyan">Privacy Policy</a>
            <a href="#" className="hover:text-brand-cyan">Terms of Service</a>
            <a href="#" className="hover:text-brand-cyan">Refund Policy</a>
          </div>
        </div>
      </div>
      
      {/* Decorative Orbs */}
      <div className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px]" />
    </footer>
  );
};
