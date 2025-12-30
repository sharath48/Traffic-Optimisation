
import React, { useState, useEffect } from 'react';
import { Junction, SignalState } from '../types';
import { getOptimizationStrategy } from '../services/geminiService';

interface PoliceTerminalProps {
  junctions: Junction[];
  onOverride: (id: string, state: SignalState) => void;
}

const PoliceTerminal: React.FC<PoliceTerminalProps> = ({ junctions, onOverride }) => {
  const [strategy, setStrategy] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchAIStrategy = async () => {
    setLoading(true);
    const result = await getOptimizationStrategy(junctions);
    setStrategy(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchAIStrategy();
  }, [junctions.filter(j => j.congestionLevel === 'CRITICAL').length]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      <div className="xl:col-span-2 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
          <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tighter">Tactical Lane Control</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {junctions.map(j => (
              <div key={j.id} className="p-5 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-200 text-sm">{j.name}</h4>
                  <span className={`text-[10px] font-mono ${j.signalState === SignalState.GREEN ? 'text-green-400' : 'text-red-400'}`}>
                    [{j.signalState}]
                  </span>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => onOverride(j.id, SignalState.RED)}
                    className="flex-1 py-2 rounded-xl text-[10px] font-black uppercase bg-red-600/10 text-red-500 border border-red-500/20 hover:bg-red-600 hover:text-white transition-all"
                  >
                    Force Stop
                  </button>
                  <button 
                    onClick={() => onOverride(j.id, SignalState.GREEN)}
                    className="flex-1 py-2 rounded-xl text-[10px] font-black uppercase bg-green-600/10 text-green-500 border border-green-500/20 hover:bg-green-600 hover:text-white transition-all"
                  >
                    Force Go
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
           <h3 className="text-xs font-black text-slate-500 uppercase mb-4">Live Incident Desk</h3>
           <div className="h-40 overflow-y-auto font-mono text-[10px] space-y-2 text-slate-500 p-2 bg-black/30 rounded-xl">
             <p>[12:01:45] AI: Optimizing West Approach (Commercial Side). High density detected.</p>
             <p>[12:02:10] SYSTEM: 4-way sync complete. Wait time reduced to 14s.</p>
             <p>[12:03:01] LOG: Red Bus identified on South lane. Prioritizing green phase.</p>
             <p className="text-cyan-400 animate-pulse">[12:04:00] MIDDLEWARE: Scanning isometric grid for bottlenecking...</p>
           </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-950 to-slate-900 border border-indigo-500/30 rounded-3xl p-8">
        <h3 className="text-lg font-black text-indigo-400 uppercase mb-4">Gemini Middleware</h3>
        {loading ? (
           <div className="space-y-4 animate-pulse">
             <div className="h-4 bg-white/5 rounded w-3/4"></div>
             <div className="h-4 bg-white/5 rounded w-full"></div>
             <div className="h-24 bg-white/5 rounded w-full"></div>
           </div>
        ) : strategy ? (
          <div className="space-y-6">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-[10px] text-indigo-300 font-bold uppercase mb-1">Max Flow Bottleneck</p>
              <p className="text-xl font-black text-white">{strategy.highestPressureJunction}</p>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {strategy.policeBriefing}
            </p>
            <button 
              onClick={fetchAIStrategy}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-xl uppercase transition-all shadow-lg shadow-indigo-600/20"
            >
              Recalculate Grid Flow
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Connecting to city neural link...</p>
        )}
      </div>
    </div>
  );
};

export default PoliceTerminal;
