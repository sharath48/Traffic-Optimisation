
import React, { useState, useEffect } from 'react';
import { Junction, SignalState } from '../types';
import { getOptimizationStrategy } from '../services/geminiService';

interface GeographicViewProps {
  junctions: Junction[];
  triggerEmergency: (id: string) => void;
}

const GeographicView: React.FC<GeographicViewProps> = ({ junctions, triggerEmergency }) => {
  const [aiData, setAiData] = useState<{ text: string, citations: any[] }>({ text: '', citations: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAI = async () => {
      setLoading(true);
      const res = await getOptimizationStrategy(junctions);
      setAiData(res);
      setLoading(false);
    };
    fetchAI();
    const interval = setInterval(fetchAI, 25000); // Less frequent AI calls to maintain grounding focus
    return () => clearInterval(interval);
  }, []);

  // Map scaling logic for the HITEC City zoom level
  const scaleLng = (lng: number) => ((lng - 78.372) / (78.390 - 78.372)) * 100;
  const scaleLat = (lat: number) => (1 - (lat - 17.445) / (17.455 - 17.445)) * 100;

  return (
    <div className="flex h-full w-full">
      {/* Interactive Map Feed */}
      <div className="flex-1 relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <iframe 
            width="100%" 
            height="100%" 
            frameBorder="0" 
            style={{ border: 0, filter: 'invert(100%) hue-rotate(180deg) brightness(85%) contrast(110%) saturate(10%)' }}
            src={`https://www.google.com/maps/embed/v1/view?key=${process.env.API_KEY}&center=17.4501,78.3808&zoom=17&maptype=roadmap`}
            allowFullScreen>
          </iframe>
        </div>

        {/* Real-time Flow Overlays */}
        <div className="absolute inset-0 pointer-events-none z-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-cyan-500/20 rounded-full animate-ping opacity-20"></div>
          
          {junctions.map(j => (
            <div 
              key={j.id}
              className="absolute transition-all duration-700 ease-in-out"
              style={{ 
                left: `${scaleLng(j.lng)}%`, 
                top: `${scaleLat(j.lat)}%` 
              }}
            >
              <div className="pointer-events-auto flex flex-col items-center -translate-x-1/2 -translate-y-1/2 group">
                <div className={`relative w-14 h-14 rounded-2xl border-2 flex items-center justify-center transition-all duration-500 bg-slate-900/90 backdrop-blur-md shadow-2xl ${
                  j.signalState === SignalState.GREEN ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]' :
                  j.signalState === SignalState.YELLOW ? 'border-amber-500' :
                  'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.4)]'
                }`}>
                  <div className="flex flex-col items-center">
                    <span className="text-white font-black text-lg leading-none">{j.vehicleCount}</span>
                    <span className="text-[7px] text-slate-500 font-bold uppercase mt-1">Lanes</span>
                  </div>
                  
                  {/* Small Signal Light indicator */}
                  <div className={`absolute -top-2 -right-2 w-5 h-5 rounded-full border-2 border-slate-900 ${
                    j.signalState === SignalState.GREEN ? 'bg-emerald-500' : j.signalState === SignalState.YELLOW ? 'bg-amber-500' : 'bg-rose-500'
                  }`}></div>
                </div>

                <div className="mt-2 bg-slate-900/95 border border-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 whitespace-nowrap shadow-xl">
                  <p className="text-[10px] font-black text-white">{j.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                      j.congestionLevel === 'LOW' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}>{j.congestionLevel}</span>
                    <span className="text-[9px] text-cyan-400 font-mono font-bold">{j.timer}s</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tactical Legend */}
        <div className="absolute top-6 left-6 z-20 bg-slate-950/80 backdrop-blur-lg border border-white/10 p-5 rounded-3xl shadow-2xl">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
             <i className="fas fa-layer-group text-cyan-400"></i> Control Matrix
           </h4>
           <div className="space-y-3">
             <div className="flex items-center gap-3">
               <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></div>
               <span className="text-[10px] font-bold text-slate-300">FLOW OPTIMIZED</span>
             </div>
             <div className="flex items-center gap-3">
               <div className="w-2.5 h-2.5 rounded-sm bg-rose-500 shadow-[0_0_8px_rose]"></div>
               <span className="text-[10px] font-bold text-slate-300">QUEUING GATEWAY</span>
             </div>
             <div className="pt-2 border-t border-white/5 mt-2">
               <div className="flex justify-between items-center gap-6">
                 <span className="text-[9px] font-bold text-slate-500 uppercase">Wait Avg</span>
                 <span className="text-[10px] font-black text-emerald-400">8.4s</span>
               </div>
             </div>
           </div>
        </div>
      </div>

      {/* Strategic Insights Panel */}
      <div className="w-[400px] border-l border-white/5 bg-slate-900/80 backdrop-blur-2xl p-8 overflow-y-auto flex flex-col">
        <div className="mb-8">
          <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] flex items-center gap-3 mb-2">
            <i className="fas fa-brain text-cyan-400"></i>
            Gemini Middleware
          </h3>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Hyd-City Neural Link Alpha</p>
        </div>

        {loading ? (
          <div className="flex-1 flex flex-col justify-center space-y-8">
            <div className="space-y-3">
              <div className="h-4 bg-white/5 rounded w-1/3 animate-pulse"></div>
              <div className="h-24 bg-white/5 rounded w-full animate-pulse"></div>
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-white/5 rounded w-1/4 animate-pulse"></div>
              <div className="h-32 bg-white/5 rounded w-full animate-pulse"></div>
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-8">
            <div className="bg-cyan-500/10 border border-cyan-500/20 p-5 rounded-[2rem] relative overflow-hidden">
               <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-400/10 blur-3xl rounded-full"></div>
               <p className="text-xs text-slate-200 leading-relaxed italic font-medium relative z-10">
                 "{aiData.text}"
               </p>
            </div>

            {aiData.citations.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Grounding References</h4>
                <div className="grid grid-cols-1 gap-3">
                  {aiData.citations.map((chunk: any, i: number) => (
                    <a 
                      key={i} 
                      href={chunk.maps?.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group p-4 bg-slate-950 rounded-2xl border border-slate-800 hover:border-cyan-500/50 transition-all duration-300"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-slate-300 group-hover:text-cyan-400 transition-colors uppercase truncate max-w-[80%]">{chunk.maps?.title || 'Cyberabad Traffic Node'}</span>
                        <i className="fas fa-arrow-up-right-from-square text-[8px] text-slate-600 group-hover:text-cyan-400"></i>
                      </div>
                      <p className="text-[9px] text-slate-500 font-mono truncate">{chunk.maps?.uri}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-auto pt-8 border-t border-white/5">
               <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                      <i className="fas fa-chart-line"></i>
                    </div>
                    <div>
                      <h5 className="text-[10px] font-black text-white uppercase">Projected Flow</h5>
                      <p className="text-xs text-slate-500">Cyber Towers Corridor</p>
                    </div>
                  </div>
                  <div className="flex items-end gap-2 h-12">
                    {[35, 45, 30, 60, 40, 75, 55, 90].map((h, i) => (
                      <div key={i} className="flex-1 bg-cyan-500/30 rounded-t-sm" style={{ height: `${h}%` }}></div>
                    ))}
                  </div>
                  <p className="text-[9px] text-center text-emerald-400 font-bold uppercase mt-4 tracking-widest">Flow Target: Stabilized</p>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeographicView;
