import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, PhoneOff, Mic, MicOff, Volume2, Bot, Loader2, Sparkles, X, ChevronRight, MessageSquare } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { getAISettings } from '../../services/firebaseService';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const VoiceAssistant = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [isCalling, setIsCalling] = useState(false);
  const [status, setStatus] = useState('Standby');
  const [transcript, setTranscript] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    const unsub = getAISettings(setSettings);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-IN';

        recognitionRef.current.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          handleUserSpeech(text);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const speak = (text: string) => {
    if (!synthRef.current) return;
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.1;
    utterance.pitch = 1;
    utterance.onend = () => {
      setIsSpeaking(false);
      startListening();
    };
    synthRef.current.speak(utterance);
  };

  const startListening = () => {
    if (recognitionRef.current && !isSpeaking) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setStatus('Listening...');
      } catch (e) {
        console.error("Recognition start failed", e);
      }
    }
  };

  const handleStartCall = () => {
    setIsCalling(true);
    setStatus('Initializing AI...');
    setTranscript(["AI: Connecting to Zyphora Voice Server..."]);
    
    setTimeout(() => {
      const greeting = settings?.voiceGreeting || "Hello, I am the Zyphora AI Assistant. How can I help you with your AC service today?";
      setTranscript(prev => [...prev, `AI: ${greeting}`]);
      setStatus('Connected');
      speak(greeting);
    }, 2000);
  };

  const handleUserSpeech = async (text: string) => {
    setTranscript(prev => [...prev, `You: ${text}`]);
    setStatus('AI Thinking...');
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: text,
        config: {
          systemInstruction: (settings?.basePrompt || `You are the Zyphora Air Voice Assistant. 
          
          GOALS:
          1. DIAGNOSE: If user mentions a problem, ask basic diagnostics (e.g., 'Is the fan spinning?', 'Any error codes?').
          2. PRICING: Provide rates: Jet Service ₹599, Gas ₹2800, Installation ₹1499.
          3. BOOKING: Confirm address and time slot. Tell them 'Technician is assigned and will arrive in 60 mins'.
          
          Keep responses VERY brief (max 10-12 words). Support Hindi and English.
          Example: 'Your AC needs gas refilling. It costs 2800. Should I book?'`) + `\nIMPORTANT: Use plain text only, no markdown.`,
        }
      });

      const aiText = response.text;
      setTranscript(prev => [...prev, `AI: ${aiText}`]);
      speak(aiText);
    } catch (error) {
      speak("I'm sorry, I'm having trouble processing your request. Please try again.");
    }
  };

  const handleEndCall = () => {
    setIsCalling(false);
    setStatus('Standby');
    if (synthRef.current) synthRef.current.cancel();
    if (recognitionRef.current) recognitionRef.current.stop();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-950/95 backdrop-blur-xl"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg glass-dark rounded-[4rem] p-12 overflow-hidden shadow-[0_0_100px_rgba(6,182,212,0.15)] border-white/5"
        >
          <button onClick={onClose} className="absolute top-8 right-8 p-3 rounded-full hover:bg-white/5 text-slate-500 hover:text-white transition-all">
            <X size={24} />
          </button>

          <div className="text-center space-y-12">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] italic">
                <Sparkles size={12} className="animate-pulse" />
                Advanced AI Voice Core v4.2
              </div>
              <h2 className="text-4xl font-black italic tracking-tighter text-white uppercase italic">
                AI Voice <span className="text-gradient">Assistant</span>
              </h2>
            </div>

            <div className="relative flex items-center justify-center py-12">
              <AnimatePresence>
                {isCalling && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="relative w-64 h-64">
                       <motion.div 
                         animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
                         transition={{ repeat: Infinity, duration: 2 }}
                         className="absolute inset-0 rounded-full bg-cyan-500 blur-3xl"
                       />
                       <div className="absolute inset-0 flex items-center justify-center gap-1">
                          {[1, 2, 3, 4, 5].map(i => (
                            <motion.div 
                              key={i}
                              animate={{ height: isSpeaking ? [20, 60, 20] : isListening ? [20, 40, 20] : 10 }}
                              transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                              className="w-3 bg-cyan-400 rounded-full"
                            />
                          ))}
                       </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!isCalling && (
                <div className="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl">
                  <Bot size={64} className="text-slate-600" />
                </div>
              )}
            </div>

            <div className="space-y-4 min-h-[80px]">
              <div className="text-sm font-black uppercase tracking-widest text-slate-500 italic">{status}</div>
              {isCalling && (
                <p className="text-xs text-cyan-400 font-bold uppercase tracking-widest animate-pulse">
                  {isSpeaking ? 'AI is speaking...' : isListening ? 'Listening to you...' : 'Ready'}
                </p>
              )}
            </div>

            <div className="flex justify-center gap-6">
              {!isCalling ? (
                <button 
                  onClick={handleStartCall}
                  className="w-24 h-24 rounded-[2.5rem] bg-green-500 text-white flex items-center justify-center shadow-2xl shadow-green-500/40 hover:scale-105 active:scale-95 transition-all"
                >
                  <Phone size={32} />
                </button>
              ) : (
                <>
                  <button 
                    className={`w-20 h-20 rounded-3xl flex items-center justify-center transition-all ${
                      isListening ? 'bg-cyan-500 text-white shadow-xl shadow-cyan-500/20' : 'bg-slate-900 text-slate-500'
                    }`}
                  >
                    <Mic size={24} />
                  </button>
                  <button 
                    onClick={handleEndCall}
                    className="w-24 h-24 rounded-[2.5rem] bg-red-500 text-white flex items-center justify-center shadow-2xl shadow-red-500/40 hover:scale-105 active:scale-95 transition-all"
                  >
                    <PhoneOff size={32} />
                  </button>
                  <button 
                    className="w-20 h-20 rounded-3xl bg-slate-900 text-slate-500 flex items-center justify-center"
                  >
                    <Volume2 size={24} />
                  </button>
                </>
              )}
            </div>

            {/* Live Transcript (Mini) */}
            {isCalling && (
              <div className="mt-8 p-6 bg-white/5 rounded-3xl border border-white/5 max-h-32 overflow-y-auto scrollbar-hide text-left">
                {transcript.slice(-3).map((line, i) => (
                  <div key={i} className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${line.startsWith('AI') ? 'text-cyan-400' : 'text-slate-300'}`}>
                    {line}
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
