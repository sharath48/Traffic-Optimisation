
import React, { useState, useEffect } from 'react';
import { IntersectionData, SignalState, AIInsight } from '../types';
import { getTrafficAnalysis } from '../services/geminiService';

interface TrafficMonitorProps {
  intersections: IntersectionData[];
}

const TrafficMonitor: React.FC<TrafficMonitorProps> = ({ intersections }) => {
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
    // Refresh insights every 15 seconds
    const interval = setInterval(fetchInsights, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Visual Grid */}
      <div className="xl:col-span-2 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {intersections.map((intersection) => (
            <div key={intersection.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-cyan-500/30 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">{intersection.name}</h3>
                  <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">{intersection.id}</p>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${
                  intersection.signalState === SignalState.GREEN ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                  intersection.signalState === SignalState.RED ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                  'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    intersection.signalState === SignalState.GREEN ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' :
                    intersection.signalState === SignalState.RED ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' :
                    'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]'
                  }`}></div>
                  {intersection.signalState}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Vehicles</p>
                  <p className="text-2xl font-bold text-white mt-1">{intersection.vehicleCount}</p>
                  <div className="w-full h-1 bg-slate-800 rounded-full mt-2 overflow-hidden">
                    <div className="bg-cyan-500 h-full" style={{ width: `${Math.min(100, (intersection.vehicleCount/50)*100)}%` }}></div>
                  </div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Wait Time</p>
                  <p className="text-2xl font-bold text-white mt-1">{intersection.avgWaitTime}<span className="text-sm font-normal text-slate-400 ml-1">s</span></p>
                  <p className={`text-[10px] mt-1 ${intersection.avgWaitTime > 30 ? 'text-red-400' : 'text-green-400'}`}>
                    {intersection.avgWaitTime > 30 ? 'High Latency' : 'Optimal'}
                  </p>
                </div>
              </div>

              {intersection.emergencyVehiclePresent && (
                <div className="mt-4 bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-center gap-3 animate-pulse">
                  <i className="fas fa-ambulance text-red-500"></i>
                  <span className="text-xs font-bold text-red-400 uppercase tracking-tighter">Emergency Signal Priority Active</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* System Logs */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-slate-200">System Logs</h3>
            <span className="text-xs text-slate-500">Real-time Vision Feed</span>
          </div>
          <div className="p-4 h-48 overflow-y-auto font-mono text-xs bg-black/40">
            {intersections.map((inter, i) => (
              <div key={i} className="mb-2">
                <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span>{' '}
                <span className="text-cyan-400">VISION_ENGINE:</span>{' '}
                <span className="text-slate-300">Detected {inter.vehicleCount} entities at {inter.name}.</span>
              </div>
            ))}
            <div className="text-purple-400 font-bold mb-2">
               <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span>{' '}
               RL_CORE: Executing policy shift at I-02 - Objective: Wait reduction.
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights Sidebar */}
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-indigo-600/20 to-cyan-600/20 border border-cyan-500/30 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full -mr-10 -mt-10"></div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
            <i className="fas fa-brain text-cyan-400"></i>
            Gemini AI Insights
          </h3>
          
          {loadingInsights ? (
            <div className="space-y-4">
              <div className="h-20 bg-slate-800/50 animate-pulse rounded-xl"></div>
              <div className="h-20 bg-slate-800/50 animate-pulse rounded-xl"></div>
              <div className="h-20 bg-slate-800/50 animate-pulse rounded-xl"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {insights.map((insight, idx) => (
                <div key={idx} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 hover:bg-slate-800/80 transition-all cursor-default group">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-slate-100 text-sm group-hover:text-cyan-400 transition-colors">{insight.title}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                      insight.impact === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      insight.impact === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                      'bg-green-500/10 text-green-400 border-green-500/20'
                    }`}>
                      {insight.impact}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">{insight.description}</p>
                  <div className="bg-slate-950/50 px-2 py-1.5 rounded-lg flex items-center gap-2">
                    <i className="fas fa-bolt text-cyan-500 text-[10px]"></i>
                    <span className="text-[10px] text-slate-500 font-mono">ACTION: {insight.actionTaken}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            <p className="text-[10px] text-slate-500 italic">Analysis powered by Gemini 3 Flash</p>
            <button className="text-xs text-cyan-400 font-bold hover:underline">Full Strategy Reports</button>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-white mb-4">Network Health</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Edge Sensors</span>
              <span className="text-sm text-green-400 font-mono">124 / 124 OK</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Signal Latency</span>
              <span className="text-sm text-cyan-400 font-mono">12ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">RL Convergence</span>
              <span className="text-sm text-purple-400 font-mono">98.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrafficMonitor;
