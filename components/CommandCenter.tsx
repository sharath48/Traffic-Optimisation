
import React, { useState, useEffect } from 'react';
import { IntersectionData, SignalState, AIInsight } from '../types';
import { getTrafficAnalysis } from '../services/geminiService';

interface CommandCenterProps {
  intersections: IntersectionData[];
  onOverride: (id: string) => void;
  onReset: () => void;
}

const CommandCenter: React.FC<CommandCenterProps> = ({ intersections, onOverride, onReset }) => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoadingInsights(true);
      const data = await getTrafficAnalysis(intersections);
      setInsights(data);
      setLoadingInsights(false);
    };
    fetchInsights();
    const interval = setInterval(fetchInsights, 20000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
      <div className="xl:col-span-3 space-y-6">
        {/* Tactical Map View (Conceptual Grid) */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 h-[400px] relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#22d3ee_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <h3 className="text-xs font-black text-cyan-400 mb-6 uppercase tracking-widest flex items-center gap-2">
            <i className="fas fa-crosshairs"></i> Real-Time Tactical Map
          </h3>
          
          <div className="relative h-full w-full">
            {intersections.map(inter => (
              <div 
                key={inter.id}
                className={`absolute transition-all duration-1000 flex flex-col items-center group cursor-pointer`}
                style={{ left: `${inter.lng}%`, top: `${inter.lat}%` }}
                onClick={() => onOverride(inter.id)}
              >
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                  inter.signalState === SignalState.GREEN ? 'bg-green-500/20 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' :
                  'bg-red-500/20 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                }`}>
                  <span className="text-[10px] font-bold text-white">{inter.vehicleCount}</span>
                </div>
                <div className="mt-2 bg-slate-950/80 px-2 py-1 rounded border border-slate-800 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-[10px] text-white font-bold whitespace-nowrap">{inter.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Intersection Control Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {intersections.map((inter) => (
            <div key={inter.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <h4 className="text-white font-bold text-sm">{inter.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] font-mono ${inter.isManualOverride ? 'text-amber-400' : 'text-slate-500'}`}>
                    {inter.isManualOverride ? '[POLICE OVERRIDE]' : '[AUTO-PILOT]'}
                  </span>
                  <span className="text-[10px] text-slate-400">• Flow: {inter.throughput} v/h</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-slate-500 mb-1">Queue</span>
                  <span className="text-xl font-black text-white leading-none">{inter.vehicleCount}</span>
                </div>
                <button 
                  onClick={() => onOverride(inter.id)}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                    inter.signalState === SignalState.GREEN ? 'bg-green-600 shadow-[0_0_10px_rgba(22,163,74,0.4)]' : 'bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.4)]'
                  }`}
                >
                  <i className="fas fa-hand-pointer text-white"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {/* Police Advisor */}
        <div className="bg-indigo-600/10 border border-indigo-500/30 rounded-3xl p-6">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-4 flex items-center gap-2">
            <i className="fas fa-shield-alt"></i> Tactical Advice
          </h3>
          
          {loadingInsights ? (
            <div className="space-y-3">
              <div className="h-12 bg-slate-800/50 animate-pulse rounded-xl"></div>
              <div className="h-12 bg-slate-800/50 animate-pulse rounded-xl"></div>
            </div>
          ) : (
            <div className="space-y-3">
              {insights.map((insight, i) => (
                <div key={i} className="bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                  <p className="text-xs font-bold text-slate-200 mb-1">{insight.title}</p>
                  <p className="text-[10px] text-slate-500 leading-tight">{insight.description}</p>
                </div>
              ))}
            </div>
          )}
          
          <button 
            onClick={onReset}
            className="w-full mt-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors uppercase"
          >
            Release All Overrides
          </button>
        </div>

        {/* Network Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <h3 className="text-xs font-black text-slate-500 uppercase mb-4">Command Center Metrics</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-[10px] mb-1">
                <span className="text-slate-500 uppercase">Average Response Delay</span>
                <span className="text-cyan-400">0.8s</span>
              </div>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full w-[10%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[10px] mb-1">
                <span className="text-slate-500 uppercase">System Integrity</span>
                <span className="text-green-400">99.9%</span>
              </div>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="bg-green-500 h-full w-[99%]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandCenter;
