
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell, PieChart, Pie
} from 'recharts';

const TRAFFIC_DATA = [
  { time: '08:00', volume: 4500, delay: 22, emissions: 45 },
  { time: '10:00', volume: 3200, delay: 15, emissions: 32 },
  { time: '12:00', volume: 3800, delay: 18, emissions: 38 },
  { time: '14:00', volume: 4100, delay: 20, emissions: 41 },
  { time: '16:00', volume: 5900, delay: 35, emissions: 62 },
  { time: '18:00', volume: 6200, delay: 42, emissions: 68 },
  { time: '20:00', volume: 2800, delay: 12, emissions: 25 },
];

const EMISSION_SAVINGS = [
  { name: 'CO2 Reduced', value: 400 },
  { name: 'Fuel Saved', value: 300 },
  { name: 'Time Saved', value: 200 },
];

const COLORS = ['#22d3ee', '#818cf8', '#a78bfa'];

const AnalyticsDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <p className="text-slate-500 font-bold text-xs uppercase mb-1">Total Throughput</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-bold text-white">42.5K</h2>
            <span className="text-green-400 text-sm font-bold flex items-center gap-1">
              <i className="fas fa-caret-up"></i> 12%
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Vehicles processed today</p>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <p className="text-slate-500 font-bold text-xs uppercase mb-1">Avg. Trip Delay</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-bold text-white">18.4</h2>
            <span className="text-green-400 text-sm font-bold flex items-center gap-1">
              <i className="fas fa-caret-down"></i> 24%
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Seconds per km optimized</p>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <p className="text-slate-500 font-bold text-xs uppercase mb-1">Carbon Offset</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-bold text-white">2.8</h2>
            <span className="text-cyan-400 text-sm font-bold ml-1">TONS</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Cumulative monthly impact</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Volume Over Time */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h3 className="text-lg font-bold text-white mb-6">Traffic Volume vs. Emissions</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TRAFFIC_DATA}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="volume" stroke="#22d3ee" fillOpacity={1} fill="url(#colorVolume)" />
                <Area type="monotone" dataKey="emissions" stroke="#818cf8" fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Delay Analysis */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h3 className="text-lg font-bold text-white mb-6">Congestion Reduction Factors</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={EMISSION_SAVINGS}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {EMISSION_SAVINGS.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              {EMISSION_SAVINGS.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">{item.name}</p>
                    <p className="text-xs text-slate-500">Increased by {item.value / 10}% this week</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
