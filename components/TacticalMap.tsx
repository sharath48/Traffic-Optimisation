
import React from 'react';
import { Junction, SignalState } from '../types';

interface TacticalMapProps {
  junctions: Junction[];
  triggerEmergency: (id: string) => void;
}

const TacticalMap: React.FC<TacticalMapProps> = ({ junctions, triggerEmergency }) => {
  // Map directions to grid positions for a 4-way visual
  const getDirectionInfo = (id: string) => {
    switch (id) {
      case 'LN-NORTH': return { pos: 'top-0 left-1/2 -translate-x-1/2', icon: 'fa-chevron-down' };
      case 'LN-SOUTH': return { pos: 'bottom-0 left-1/2 -translate-x-1/2', icon: 'fa-chevron-up' };
      case 'LN-WEST': return { pos: 'left-0 top-1/2 -translate-y-1/2', icon: 'fa-chevron-right' };
      case 'LN-EAST': return { pos: 'right-0 top-1/2 -translate-y-1/2', icon: 'fa-chevron-left' };
      default: return { pos: '', icon: '' };
    }
  };

  return (
    <div className="relative w-full aspect-video flex items-center justify-center">
      
      {/* Central 4-Way Cross CSS Art */}
      <div className="absolute w-[60%] h-32 bg-slate-800/30 rounded-full blur-3xl opacity-20"></div>
      
      {/* Intersection Lines */}
      <div className="absolute w-full h-1 bg-white/5 top-1/2 -translate-y-1/2"></div>
      <div className="absolute h-full w-1 bg-white/5 left-1/2 -translate-x-1/2"></div>

      {/* Approach Lanes */}
      <div className="relative w-full h-full max-w-4xl mx-auto">
        {junctions.map((j) => {
          const info = getDirectionInfo(j.id);
          return (
            <div 
              key={j.id} 
              className={`absolute p-6 w-72 bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl transition-all duration-700 ${info.pos} ${j.isEmergency ? 'border-red-500 ring-4 ring-red-500/20' : 'hover:border-cyan-500/30'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${j.signalState === SignalState.GREEN ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                    <i className={`fas ${info.icon}`}></i>
                  </div>
                  <div>
                    <h3 className="text-[11px] font-black uppercase text-white truncate w-32">{j.name}</h3>
                    <p className="text-[9px] text-slate-500 font-mono">{j.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => triggerEmergency(j.id)}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                >
                  <i className="fas fa-bolt text-[10px]"></i>
                </button>
              </div>

              <div className="flex gap-4 items-center">
                {/* Traffic Signal Stack */}
                <div className="flex flex-col gap-1.5 p-1.5 bg-black rounded-xl border border-white/5">
                  <div className={`w-3 h-3 rounded-full ${j.signalState === SignalState.RED ? 'bg-red-500 shadow-[0_0_8px_red]' : 'bg-red-950/20'}`}></div>
                  <div className={`w-3 h-3 rounded-full ${j.signalState === SignalState.YELLOW ? 'bg-yellow-500 shadow-[0_0_8px_yellow]' : 'bg-yellow-950/20'}`}></div>
                  <div className={`w-3 h-3 rounded-full ${j.signalState === SignalState.GREEN ? 'bg-green-500 shadow-[0_0_8px_green]' : 'bg-green-950/20'}`}></div>
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-[9px] font-bold text-slate-500 uppercase">Density</span>
                    <span className={`text-sm font-black ${j.vehicleCount > 20 ? 'text-red-500' : 'text-cyan-400'}`}>{j.vehicleCount} cars</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${j.vehicleCount > 20 ? 'bg-red-500' : 'bg-cyan-500'}`}
                      style={{ width: `${Math.min(100, (j.vehicleCount / 30) * 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Phase Time</span>
                    <span className="text-[10px] font-black text-white">{j.timer}s</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Central Core AI Hub */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-slate-900 border-4 border-slate-800 rounded-full flex flex-col items-center justify-center z-10 shadow-[0_0_50px_rgba(34,211,238,0.1)]">
           <div className="w-16 h-16 bg-cyan-500/10 rounded-2xl flex items-center justify-center border border-cyan-500/20 mb-2">
             <i className="fas fa-microchip text-2xl text-cyan-400"></i>
           </div>
           <p className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Core Traffic AI</p>
           <p className="text-[8px] text-slate-500 font-mono mt-1">PPO-v2 ACTIVE</p>
        </div>
      </div>
    </div>
  );
};

export default TacticalMap;
