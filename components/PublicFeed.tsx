
import React from 'react';
import { PublicAlert } from '../types';

interface PublicFeedProps {
  alerts: PublicAlert[];
}

const PublicFeed: React.FC<PublicFeedProps> = ({ alerts }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-cyan-500 rounded-2xl flex items-center justify-center text-white text-2xl">
            <i className="fas fa-mobile-alt"></i>
          </div>
          <div>
            <h2 className="text-xl font-black text-white">SmartPath Public App</h2>
            <p className="text-xs text-slate-500">Live Driver Notifications & Traffic Alerts</p>
          </div>
        </div>

        {alerts.length === 0 ? (
          <div className="text-center py-12">
            <i className="fas fa-check-circle text-green-500 text-4xl mb-4"></i>
            <p className="text-slate-400 font-bold">Traffic Flowing Smoothly</p>
            <p className="text-xs text-slate-500">No active alerts for your area.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map(alert => (
              <div 
                key={alert.id} 
                className={`p-5 rounded-2xl border ${
                  alert.severity === 'high' ? 'bg-red-500/10 border-red-500/30' : 'bg-slate-950 border-slate-800'
                } animate-in slide-in-from-top duration-300`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                    alert.severity === 'high' ? 'bg-red-500 text-white' : 'bg-cyan-500 text-white'
                  }`}>
                    {alert.type}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">{alert.timestamp}</span>
                </div>
                <p className={`text-sm font-bold leading-relaxed ${alert.severity === 'high' ? 'text-red-200' : 'text-slate-200'}`}>
                  {alert.message}
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Broadway District / Wall St</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase mb-2">Avg. Wait Reduction</p>
          <p className="text-3xl font-black text-green-400">35%</p>
        </div>
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase mb-2">CO2 Emissions Saved</p>
          <p className="text-3xl font-black text-cyan-400">1.2t</p>
        </div>
      </div>
    </div>
  );
};

export default PublicFeed;
