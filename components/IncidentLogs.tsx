
import React from 'react';

const IncidentLogs: React.FC = () => {
  const logs = [
    { id: 1, type: 'MANUAL_OVERRIDE', actor: 'OFFICER_421', location: 'Broadway & Wall St', time: '2 mins ago', details: 'Cleared lane for construction vehicle.' },
    { id: 2, type: 'AI_OPTIMIZATION', actor: 'RL_CORE', location: 'Main & 5th Ave', time: '5 mins ago', details: 'Phase shifted to reduce 12% delay.' },
    { id: 3, type: 'EMERGENCY_WAVE', actor: 'HQ_DISPATCH', location: 'CITY_WIDE', time: '12 mins ago', details: 'Ambulance path clearing initiated.' },
    { id: 4, type: 'SENSOR_ALERT', actor: 'VISION_NODE_04', location: 'Park Pkwy', time: '20 mins ago', details: 'Detected stalled vehicle in lane 2.' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <h2 className="text-xl font-black text-white mb-6 uppercase tracking-tighter">Tactical Operations Log</h2>
        
        <div className="overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <th className="pb-4">Type</th>
                <th className="pb-4">Authorized By</th>
                <th className="pb-4">Location</th>
                <th className="pb-4">Time</th>
                <th className="pb-4">Action Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {logs.map(log => (
                <tr key={log.id} className="group hover:bg-white/5 transition-colors">
                  <td className="py-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      log.type === 'EMERGENCY_WAVE' ? 'border-red-500 text-red-400 bg-red-500/10' :
                      log.type === 'MANUAL_OVERRIDE' ? 'border-amber-500 text-amber-400 bg-amber-500/10' :
                      'border-cyan-500 text-cyan-400 bg-cyan-500/10'
                    }`}>
                      {log.type}
                    </span>
                  </td>
                  <td className="py-4 text-xs font-mono text-slate-300">{log.actor}</td>
                  <td className="py-4 text-xs text-slate-300">{log.location}</td>
                  <td className="py-4 text-xs text-slate-500">{log.time}</td>
                  <td className="py-4 text-xs text-slate-400 italic">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-amber-600/10 border border-amber-500/30 rounded-2xl p-6">
        <h3 className="text-xs font-black text-amber-400 uppercase mb-2">Evidence & Compliance</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          All tactical overrides and manual signal adjustments are cryptographically logged for audit purposes. System maintains 100% compliance with City Infrastructure Safety Protocol 14.
        </p>
      </div>
    </div>
  );
};

export default IncidentLogs;
