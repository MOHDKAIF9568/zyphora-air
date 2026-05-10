import React, { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { listenToTechnicianLocation } from '../../services/firebaseService';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Navigation, Clock } from 'lucide-react';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface LiveTrackerProps {
  techId: string;
  techName?: string;
  customerAddress?: string;
}

export const LiveTracker = ({ techId, techName, customerAddress }: LiveTrackerProps) => {
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    if (!techId) return;
    const unsubscribe = listenToTechnicianLocation(techId, (loc) => {
      if (loc) {
        setLocation({ lat: loc.lat, lng: loc.lng });
        setLastUpdate(new Date());
      }
    });
    return () => unsubscribe();
  }, [techId]);

  if (!hasValidKey) {
    return (
      <div className="w-full h-64 bg-slate-900 rounded-[2.5rem] flex items-center justify-center p-8 text-center overflow-hidden relative">
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full bg-[radial-gradient(circle,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
        </div>
        <div className="relative z-10">
          <MapPin className="text-cyan-500 mx-auto mb-4 animate-bounce" size={32} />
          <h4 className="text-white font-black uppercase tracking-widest text-sm mb-2">Live Tracking (Demo Mode)</h4>
          <p className="text-slate-500 text-[10px] leading-relaxed max-w-xs mx-auto font-bold uppercase tracking-widest">
            Assigning your technician... <br />
            {location ? `Tech is at: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Wait for location ping...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[300px] bg-slate-100 rounded-[2.5rem] overflow-hidden relative border-4 border-white shadow-2xl">
      <APIProvider apiKey={API_KEY}>
        <Map
          defaultCenter={location || { lat: 28.5355, lng: 77.3910 }} // Default to Noida
          defaultZoom={13}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <AnimatePresence>
            {location && (
              <AdvancedMarker position={location} title={techName}>
                <Pin background="#06b6d4" glyphColor="#fff" borderColor="#0891b2" />
              </AdvancedMarker>
            )}
          </AnimatePresence>
        </Map>
      </APIProvider>
      
      {/* Overlay Info */}
      <div className="absolute bottom-4 left-4 right-4 flex gap-4">
        <div className="flex-1 bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="w-10 h-10 bg-cyan-500 text-white rounded-2xl flex items-center justify-center animate-pulse">
            <Navigation size={20} />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Live Status</p>
            <p className="text-xs font-black text-slate-900 uppercase italic">On the way to you</p>
          </div>
        </div>
        <div className="bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-xl flex items-center gap-2">
          <Clock size={16} className="text-cyan-500" />
          <span className="text-[10px] font-black text-slate-900">4 MINS</span>
        </div>
      </div>
    </div>
  );
};
