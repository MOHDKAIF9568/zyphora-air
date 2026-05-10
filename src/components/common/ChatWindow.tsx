import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, X, User, Bot, Loader2 } from 'lucide-react';
import { sendChatMessage, getChatMessages } from '../../services/firebaseService';
import { auth } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

interface ChatWindowProps {
  bookingId: string;
  recipientName: string;
  onClose: () => void;
}

export const ChatWindow = ({ bookingId, recipientName, onClose }: ChatWindowProps) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let unsubscribeSnap: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        unsubscribeSnap = getChatMessages(bookingId, (msgs) => {
          setMessages(msgs);
        });
      } else {
        setMessages([]);
      }
    });

    return () => {
      unsubAuth();
      unsubscribeSnap?.();
    };
  }, [bookingId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');
    await sendChatMessage(bookingId, text, 'user');
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-md h-[600px] glass-dark rounded-[3rem] overflow-hidden flex flex-col shadow-2xl border-white/10"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
              <User className="text-cyan-400" size={20} />
            </div>
            <div>
              <h3 className="text-white font-black uppercase tracking-widest text-xs">{recipientName}</h3>
              <p className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold">Support: 9568377210 | Online • Project Chat</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-slate-400">
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">No messages yet. Send a message to start the conversation.</p>
            </div>
          )}
          {messages.map((msg, i) => {
             const isMe = msg.senderId === auth.currentUser?.uid;
             return (
               <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[80%] p-4 rounded-2xl text-xs leading-relaxed ${
                   isMe 
                    ? 'bg-blue-600 text-white font-bold rounded-tr-none' 
                    : 'bg-white/10 text-slate-200 font-medium rounded-tl-none border border-white/5'
                 }`}>
                   {msg.text}
                 </div>
               </div>
             )
          })}
        </div>

        {/* Input */}
        <div className="p-6 border-t border-white/5 bg-slate-950/20">
          <div className="flex gap-2 p-2 glass rounded-2xl border-white/10">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              className="flex-1 bg-transparent border-none outline-none text-white text-sm px-2"
            />
            <button 
              onClick={handleSend}
              className="w-10 h-10 rounded-xl bg-cyan-500 text-white flex items-center justify-center hover:bg-cyan-400 transition-colors shadow-lg"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
