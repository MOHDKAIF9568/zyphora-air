import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Bot, User, Sparkles } from 'lucide-react';

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Hi there! I am your Zyphora AI assistant. How can I help you keep your AC in perfect shape today?' }
  ]);
  const [input, setInput] = useState('');

  const quickReplies = [
    "Book AC Service", "Check Prices", "Track Booking", "Gas Refill Help"
  ];

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg = { role: 'user', content: input };
    setMessages([...messages, newMsg]);
    setInput('');
    
    // Simple bot logic for demo
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: `Thanks for asking! I'm checking the ${input} for you. Would you like to schedule a technician visit?` 
      }]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 rounded-full bg-brand-dark flex items-center justify-center text-brand-cyan shadow-2xl relative group"
      >
        <div className="absolute inset-0 bg-brand-cyan/20 rounded-full animate-ping group-hover:block hidden" />
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
        {!isOpen && (
          <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white font-bold">
            1
          </div>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-20 right-0 w-[350px] md:w-[400px] h-[500px] glass overflow-hidden rounded-[2.5rem] flex flex-col shadow-2xl border-white/30"
          >
            {/* Header */}
            <div className="p-6 bg-brand-dark text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-cyan/20 flex items-center justify-center text-brand-cyan border border-brand-cyan/30">
                <Bot size={20} />
              </div>
              <div>
                <h4 className="font-bold flex items-center gap-2">
                  Zyphora Assistant
                  <Sparkles size={14} className="text-brand-cyan" />
                </h4>
                <div className="text-[10px] uppercase font-bold text-brand-cyan tracking-widest flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  Always Online
                </div>
              </div>
            </div>

            {/* Chat View */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white/50">
              {messages.map((m, i) => (
                <motion.div
                  initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                    m.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 shadow-sm border border-slate-100 rounded-tl-none'
                  }`}>
                    {m.content}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Quick Replies */}
            <div className="px-6 py-2 flex flex-wrap gap-2 mb-2">
              {quickReplies.map(reply => (
                <button 
                  key={reply}
                  onClick={() => { setInput(reply); }}
                  className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-brand-ice text-blue-600 hover:bg-blue-600 hover:text-white transition-colors"
                >
                  {reply}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-100 bg-white">
              <div className="flex items-center gap-2 bg-slate-100 rounded-full px-4 py-2">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about AC services..."
                  className="flex-1 bg-transparent border-none outline-none text-sm py-1"
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <button 
                  onClick={handleSend}
                  className="p-1.5 bg-blue-600 text-white rounded-full hover:scale-110 transition-transform"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
