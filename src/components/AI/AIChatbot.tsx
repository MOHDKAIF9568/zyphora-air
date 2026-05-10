import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Bot, User, Sparkles, Loader2, ArrowUpRight } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { getAISettings } from '../../services/firebaseService';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([
    { role: 'ai', text: "Hello! I'm your Zyphora Air assistant. How can I help you with your AC today? For direct support, WhatsApp us at 9568377210." }
  ]);
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = getAISettings(setSettings);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: settings?.basePrompt || `You are Zyphora AI, the technical expert for Zyphora Air (AC Services). 
          
          MISSION:
          1. ISSUE DETECTION: If user describes a problem (e.g., 'AC not cooling', 'noise', 'water leakage'), ask 2-3 technical questions to Narrow down the issue.
          2. PRICING ESTIMATE: Provide approximate prices based on our official list:
             - Foam & Power Jet Service: ₹599
             - Power Jet Cleaning: ₹499
             - Gas Refill: ₹2800 (starts from, includes leak test)
             - PCB Repair: ₹1500 (approx)
             - Installation: ₹1499
             - Water Leakage: ₹599
          3. BOOKING ASSISTANCE: Guide the user to click the 'Book Now' button in the navbar or provide our helpline: 9568377210.
          
          CONSTRAINTS:
          - Be extremely professional but conversational.
          - Support Hindi (Hinglish) naturally.
          - Mention 30-day warranty on all repairs.
          
          SERVICE RADIUS: Noida, Greater Noida, Indirapuram, Ghaziabad.
          
          If user asks 'Aap kaun ho?', reply 'I am Zyphora AI, your technical AC assistant.'`,
        }
      });

      setMessages(prev => [...prev, { role: 'ai', text: response.text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I'm having trouble connecting. Please try again or call our support." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-20 right-0 w-[400px] h-[600px] glass-dark rounded-[2.5rem] border-white/10 shadow-2xl overflow-hidden flex flex-col shadow-cyan-500/10"
          >
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-cyan-600 to-blue-600 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                  <Bot size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-white font-black uppercase tracking-widest text-sm">Zyphora AI</h3>
                  <p className="text-[10px] text-cyan-100 uppercase tracking-widest font-bold">Support: 9568377210</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-cyan-500 text-white font-bold rounded-tr-none' 
                      : 'bg-white/5 text-slate-300 font-medium rounded-tl-none border border-white/5'
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 border border-white/5">
                    <Loader2 className="animate-spin text-cyan-400" size={16} />
                    <span className="text-xs text-slate-500 uppercase font-black tracking-widest italic">Analyzing...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-6 border-t border-white/5 bg-slate-950/50">
              <div className="flex gap-2 p-2 glass rounded-2xl border-white/10">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about AC repair..."
                  className="flex-1 bg-transparent border-none outline-none text-white text-sm px-2"
                />
                <button 
                  onClick={handleSend}
                  className="w-10 h-10 rounded-xl bg-cyan-500 text-white flex items-center justify-center hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl relative ${
          isOpen ? 'bg-white text-brand-dark rotate-90' : 'btn-gradient text-white rotate-0'
        }`}
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-4 border-brand-dark rounded-full" />
        )}
      </button>
    </div>
  );
};
