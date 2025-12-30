
import React, { useState, useEffect } from 'react';
import { generateProjectDocumentation } from '../services/geminiService';

const Documentation: React.FC = () => {
  const [docContent, setDocContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      setLoading(true);
      const content = await generateProjectDocumentation();
      setDocContent(content);
      setLoading(false);
    };
    fetchDocs();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8">
          <i className="fas fa-graduation-cap text-6xl text-slate-800 -rotate-12"></i>
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-2">Final Year Engineering Project</h2>
        <p className="text-cyan-400 font-mono text-sm uppercase tracking-widest mb-6">Technical Specification & Research</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Language</p>
            <p className="text-slate-200 font-bold">Python 3.11</p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Vision</p>
            <p className="text-slate-200 font-bold">OpenCV / YOLOv8</p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <p className="text-[10px] font-bold text-slate-500 uppercase">AI Logic</p>
            <p className="text-slate-200 font-bold">PPO / SB3</p>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Frontend</p>
            <p className="text-slate-200 font-bold">React / D3</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-4 w-3/4 bg-slate-800 animate-pulse rounded"></div>
            <div className="h-4 w-full bg-slate-800 animate-pulse rounded"></div>
            <div className="h-4 w-5/6 bg-slate-800 animate-pulse rounded"></div>
            <div className="h-40 w-full bg-slate-800 animate-pulse rounded mt-8"></div>
          </div>
        ) : (
          <div className="prose prose-invert prose-cyan max-w-none prose-p:text-slate-400 prose-headings:text-white prose-strong:text-cyan-400">
            <div className="whitespace-pre-wrap font-sans text-slate-300 leading-relaxed">
              {docContent}
            </div>
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <h3 className="text-xl font-bold text-white mb-6">Architecture Diagram</h3>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 p-8 bg-slate-950 rounded-2xl border border-slate-800">
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center border border-blue-500/40">
              <i className="fas fa-camera text-blue-400 text-2xl"></i>
            </div>
            <span className="text-xs font-bold text-slate-400">Edge Sensing</span>
          </div>
          <i className="fas fa-arrow-right text-slate-700 hidden md:block"></i>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center border border-purple-500/40">
              <i className="fas fa-search text-purple-400 text-2xl"></i>
            </div>
            <span className="text-xs font-bold text-slate-400">Vision Processing</span>
          </div>
          <i className="fas fa-arrow-right text-slate-700 hidden md:block"></i>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl flex items-center justify-center border border-cyan-500/40">
              <i className="fas fa-brain text-cyan-400 text-2xl"></i>
            </div>
            <span className="text-xs font-bold text-slate-400">RL Core Controller</span>
          </div>
          <i className="fas fa-arrow-right text-slate-700 hidden md:block"></i>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center border border-green-500/40">
              <i className="fas fa-desktop text-green-400 text-2xl"></i>
            </div>
            <span className="text-xs font-bold text-slate-400">Smart Dashboard</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Documentation;
