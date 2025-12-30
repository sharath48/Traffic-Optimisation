
import React from 'react';
import { ViewType } from '../types';

interface SidebarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const menu = [
    { id: 'SIMULATOR' as ViewType, label: 'Live Simulator', icon: 'fa-microchip' },
    { id: 'GEOGRAPHIC_MAP' as ViewType, label: 'Geo-Map Hub', icon: 'fa-earth-asia' },
    { id: 'POLICE_TERMINAL' as ViewType, label: 'Police Desk', icon: 'fa-shield-halved' },
    { id: 'CITIZEN_APP' as ViewType, label: 'Driver App', icon: 'fa-mobile-retro' },
  ];

  return (
    <aside className="w-72 bg-slate-900 border-r border-white/5 flex flex-col hidden lg:flex shadow-2xl z-50">
      <div className="p-8 border-b border-white/5">
         <div className="flex items-center gap-3 mb-2">
           <div className="w-10 h-10 bg-gradient-to-tr from-cyan-600 to-cyan-400 rounded-xl flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
             <i className="fas fa-traffic-light text-xl"></i>
           </div>
           <span className="text-2xl font-black tracking-tighter text-white uppercase italic">Nexus<span className="text-cyan-400">4</span></span>
         </div>
         <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-none">AI Traffic Middleware</p>
      </div>

      <nav className="flex-1 p-4 space-y-3 mt-4">
        {menu.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${currentView === item.id ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-xl shadow-cyan-500/5' : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'}`}
          >
            <i className={`fas ${item.icon} text-lg group-hover:scale-110 transition-transform`}></i>
            <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 m-4 bg-black/40 rounded-3xl border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Engine Status</span>
          <span className="text-[10px] text-cyan-500 font-mono font-black">STABLE</span>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></div>
            <span className="text-[9px] font-bold text-slate-400 uppercase">Physics Loop: 60FPS</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
            <span className="text-[9px] font-bold text-slate-400 uppercase">Detection: active</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
