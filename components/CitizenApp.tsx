
import React from 'react';
import { Junction, TrafficAlert } from '../types';

interface CitizenAppProps {
  junctions: Junction[];
  alerts: TrafficAlert[];
}

const CitizenApp: React.FC<CitizenAppProps> = ({ junctions, alerts }) => {
  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8 shadow-2xl relative">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-1 bg-slate-800 rounded-full"></div>
        </div>

        <div className="flex items-center gap-4 mb-8">
           <div className="w-12 h-12 bg-cyan-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-cyan-500/30">
             <i className="fas fa-route"></i>
           </div>
           <div>
             <h2 className="text-xl font-black text-white">SmartPath Live</h2>
             <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Safe Drive Navigator</p>
           </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-500 uppercase">Congestion Map</h3>
          {junctions.map(j => (
            <div key={j.id} className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${j.congestionLevel === 'LOW' ? 'bg-green-500' : j.congestionLevel === 'MEDIUM' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                <span className="text-xs font-bold text-slate-200">{j.name}</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-1 rounded bg-white/5 ${j.congestionLevel === 'HIGH' || j.congestionLevel === 'CRITICAL' ? 'text-red-400' : 'text-slate-500'}`}>
                {j.vehicleCount} cars
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <h3 className="text-xs font-black text-slate-500 uppercase mb-4">Real-Time Divert Alerts</h3>
          <div className="space-y-3">
            {alerts.length > 0 ? alerts.map(a => (
               <div key={a.id} className={`p-4 rounded-2xl border ${a.severity === 'EMERGENCY' ? 'bg-red-500/10 border-red-500/20' : 'bg-slate-800/30 border-slate-700/50'}`}>
                 <p className={`text-[11px] font-bold leading-relaxed ${a.severity === 'EMERGENCY' ? 'text-red-300' : 'text-slate-300'}`}>
                   {a.message}
                 </p>
                 <span className="text-[9px] text-slate-500 mt-2 block font-mono">{a.timestamp}</span>
               </div>
            )) : (
              <p className="text-xs text-slate-600 text-center py-8 italic">No alerts for current location.</p>
            )}
          </div>
        </div>

        <div className="mt-8 p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl">
          <p className="text-[11px] font-bold text-cyan-300">
            <i className="fas fa-magic mr-2"></i>
            AI Route Advice: Avoid Airport Rd (J-WEST) for the next 15 minutes due to heavy buildup.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CitizenApp;
