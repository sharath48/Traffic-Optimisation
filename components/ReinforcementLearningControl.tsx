
import React, { useState } from 'react';

const ReinforcementLearningControl: React.FC = () => {
  const [learningRate, setLearningRate] = useState(0.001);
  const [gamma, setGamma] = useState(0.99);
  const [modelType, setModelType] = useState('PPO');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Reward Curve Simulation */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">RL Agent Performance (Reward Function)</h3>
            <span className="text-xs bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full border border-cyan-500/20 uppercase font-mono">
              Policy: Stable_Baseline3_{modelType}
            </span>
          </div>
          
          <div className="relative h-64 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-end">
            {/* Simple Animated CSS Chart Representation */}
            <div className="absolute inset-0 grid grid-cols-12 items-end px-4 pb-2 gap-2">
              {[40, 35, 45, 30, 50, 65, 55, 75, 80, 85, 92, 95].map((val, i) => (
                <div 
                  key={i} 
                  className="bg-cyan-500/40 border-t-2 border-cyan-400 w-full transition-all duration-1000"
                  style={{ height: `${val}%` }}
                ></div>
              ))}
            </div>
            <div className="absolute top-4 left-4 text-xs font-mono text-slate-500">
              Reward Target: Minimize Global Wait Time
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">Exploration Rate</p>
              <p className="text-xl font-bold text-white">0.05</p>
            </div>
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">Training Step</p>
              <p className="text-xl font-bold text-white">142,500</p>
            </div>
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">Convergence</p>
              <p className="text-xl font-bold text-green-400">99.8%</p>
            </div>
          </div>
        </div>

        {/* State Space Debugger */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Multi-Agent State Representation</h3>
          <div className="space-y-3">
            {[1, 2, 3, 4].map(agent => (
              <div key={agent} className="flex items-center gap-4 p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                  A{agent}
                </div>
                <div className="flex-1 grid grid-cols-4 gap-2">
                  <div className="text-[10px] text-slate-500">Queue: <span className="text-slate-200">12</span></div>
                  <div className="text-[10px] text-slate-500">Phase: <span className="text-slate-200">G_NS</span></div>
                  <div className="text-[10px] text-slate-500">Action: <span className="text-cyan-400">MAINTAIN</span></div>
                  <div className="text-[10px] text-slate-500">Conf: <span className="text-slate-200">0.94</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hyperparameter Config */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-6">Control Hyperparameters</h3>
        
        <div className="space-y-6">
          <div>
            <label className="text-sm text-slate-400 block mb-2">Policy Model</label>
            <select 
              value={modelType}
              onChange={(e) => setModelType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="PPO">Proximal Policy Optimization</option>
              <option value="DQN">Deep Q-Network</option>
              <option value="A2C">Advantage Actor-Critic</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm text-slate-400">Learning Rate</label>
              <span className="text-xs text-cyan-400 font-mono">{learningRate}</span>
            </div>
            <input 
              type="range" min="0.0001" max="0.01" step="0.0001"
              value={learningRate}
              onChange={(e) => setLearningRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm text-slate-400">Gamma (Discount Factor)</label>
              <span className="text-xs text-cyan-400 font-mono">{gamma}</span>
            </div>
            <input 
              type="range" min="0.5" max="0.999" step="0.001"
              value={gamma}
              onChange={(e) => setGamma(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div className="pt-6 space-y-3">
            <button className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-cyan-500/20">
              Apply Engine Update
            </button>
            <button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-xl transition-all">
              Reset Policy to Baseline
            </button>
          </div>
        </div>

        <div className="mt-8 bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl">
          <div className="flex gap-3">
            <i className="fas fa-exclamation-triangle text-amber-500 mt-1"></i>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              <strong>Warning:</strong> Policy updates trigger real-time recalculation of traffic light cycles across all connected nodes. Expect minor synchronization jitter during deployment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReinforcementLearningControl;
