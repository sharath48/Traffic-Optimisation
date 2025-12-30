
import React, { useState, useEffect, useRef } from 'react';
import { Junction, SignalState, ViewType, TrafficAlert } from './types';
import TacticalMap from './components/TacticalMap';
import GeographicView from './components/GeographicView';
import PoliceTerminal from './components/PoliceTerminal';
import CitizenApp from './components/CitizenApp';
import Sidebar from './components/Sidebar';
import TrafficSimulator from './components/TrafficSimulator';

const CYBER_TOWERS_LANES: Junction[] = [
  { id: 'LN-NORTH', name: 'KPHB Approach (North)', vehicleCount: 10, signalState: SignalState.GREEN, timer: 5, isEmergency: false, congestionLevel: 'LOW', lat: 17.4520, lng: 78.3808 },
  { id: 'LN-SOUTH', name: 'Mindspace Approach (South)', vehicleCount: 5, signalState: SignalState.RED, timer: 0, isEmergency: false, congestionLevel: 'MEDIUM', lat: 17.4480, lng: 78.3808 },
  { id: 'LN-EAST', name: 'Jubilee Hills Rd (East)', vehicleCount: 8, signalState: SignalState.RED, timer: 0, isEmergency: false, congestionLevel: 'LOW', lat: 17.4501, lng: 78.3850 },
  { id: 'LN-WEST', name: 'Kondapur Main Rd (West)', vehicleCount: 12, signalState: SignalState.RED, timer: 0, isEmergency: false, congestionLevel: 'HIGH', lat: 17.4501, lng: 78.3750 },
];

const INITIAL_GREEN_DURATION = 5; // Updated per request
const MIN_GREEN_DURATION = 3;   // Lowered to accommodate 5s total cycle
const YELLOW_DURATION = 3;
const DEMAND_THRESHOLD = 10;    // Threshold of 10 vehicles to trigger switch

const App: React.FC = () => {
  const [junctions, setJunctions] = useState<Junction[]>(CYBER_TOWERS_LANES);
  const [alerts, setAlerts] = useState<TrafficAlert[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>('SIMULATOR');
  const [emergencyActive, setEmergencyActive] = useState(false);
  
  const activeIndexRef = useRef(0);
  const transitionRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      // If an emergency is active, the triggerEmergency function takes full control of state
      // We skip the normal adaptive cycle until the emergency is cleared
      if (emergencyActive) {
        setJunctions(prev => prev.map(j => {
          if (j.isEmergency && j.timer > 0) {
            return { ...j, timer: j.timer - 1 };
          }
          return j;
        }));
        return;
      }

      setJunctions(prev => {
        const next = prev.map(j => ({ ...j }));
        const activeIdx = activeIndexRef.current;
        const currentActive = next[activeIdx];

        // Ensure all non-active junctions are RED
        next.forEach((j, idx) => {
          if (idx !== activeIdx) {
            j.signalState = SignalState.RED;
            j.timer = 0;
          }
        });

        // 1. Advance the timer for the active signal
        if (currentActive.timer > 0) {
          currentActive.timer -= 1;
        }

        // 2. Logic to determine if we should switch signals
        // High Demand: Any lane has more than 10 vehicles
        const highDemandIdx = next.findIndex((j, idx) => idx !== activeIdx && j.vehicleCount >= DEMAND_THRESHOLD);
        const isHighDemandElsewhere = highDemandIdx !== -1;
        
        // Time Check: Has the minimum green time passed?
        const timeElapsed = INITIAL_GREEN_DURATION - currentActive.timer;
        const minTimePassed = timeElapsed >= MIN_GREEN_DURATION;

        // Condition to switch: 
        const shouldSwitch = currentActive.timer <= 0 || (isHighDemandElsewhere && minTimePassed);

        if (shouldSwitch && !transitionRef.current && currentActive.signalState === SignalState.GREEN) {
          currentActive.signalState = SignalState.YELLOW;
          currentActive.timer = YELLOW_DURATION;
          transitionRef.current = true;
          
          if (isHighDemandElsewhere) {
            addAlert(`ADAPTIVE RELEASE: High demand (>10) on ${next[highDemandIdx].name}.`, 'INFO');
          }
        } else if (currentActive.timer <= 0 && transitionRef.current) {
          currentActive.signalState = SignalState.RED;
          currentActive.timer = 0;
          transitionRef.current = false;
          
          // Move to the demand lane or next in cycle
          if (highDemandIdx !== -1) {
            activeIndexRef.current = highDemandIdx;
          } else {
            activeIndexRef.current = (activeIdx + 1) % next.length;
          }
          
          const newActive = next[activeIndexRef.current];
          newActive.signalState = SignalState.GREEN;
          newActive.timer = INITIAL_GREEN_DURATION;
        }

        // 3. Update vehicle counts for simulation feedback
        return next.map((j) => {
          let count = j.vehicleCount;
          
          // Arrival simulation (approx 10% chance per second per lane)
          if (Math.random() > 0.9) {
            count += 1;
          }

          // Departure simulation (only for Green signals)
          if (j.signalState === SignalState.GREEN && count > 0) {
            if (Math.random() > 0.3) { // Faster departure rate for shorter cycles
              count = Math.max(0, count - 1);
            }
          }

          let congestion: Junction['congestionLevel'] = 'LOW';
          if (count >= 10) congestion = 'MEDIUM';
          if (count >= 15) congestion = 'HIGH';
          if (count >= 20) congestion = 'CRITICAL';

          return { ...j, vehicleCount: count, congestionLevel: congestion };
        });
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [emergencyActive]);

  const handleManualOverride = (id: string, state: SignalState) => {
    setEmergencyActive(false); // Reset emergency if manual control is taken
    setJunctions(prev => {
      const targetIdx = prev.findIndex(j => j.id === id);
      if (targetIdx === -1) return prev;
      
      activeIndexRef.current = targetIdx;
      transitionRef.current = false;

      return prev.map((j, idx) => {
        if (idx === targetIdx) {
          return { ...j, signalState: state, timer: state === SignalState.GREEN ? 30 : 0, isEmergency: false };
        }
        return { ...j, signalState: SignalState.RED, timer: 0, isEmergency: false };
      });
    });
    addAlert(`MANUAL OVERRIDE: ${id} set to ${state}.`, 'WARNING');
  };

  const triggerEmergency = (id: string) => {
    setEmergencyActive(true);
    addAlert(`EMERGENCY: CLEAR PATH PROTOCOL ACTIVE for ${id}.`, 'EMERGENCY');
    
    setJunctions(prev => {
      const targetIdx = prev.findIndex(j => j.id === id);
      activeIndexRef.current = targetIdx;
      transitionRef.current = false;
      
      return prev.map((j, idx) => {
        if (idx === targetIdx) {
          return { 
            ...j, 
            signalState: SignalState.GREEN, 
            timer: 45, // 45s of priority green
            isEmergency: true 
          };
        }
        return { 
          ...j, 
          signalState: SignalState.RED, 
          timer: 0, 
          isEmergency: false 
        };
      });
    });

    // Reset after a set time or until the priority vehicle is cleared
    setTimeout(() => {
      setEmergencyActive(false);
      setJunctions(prev => prev.map(j => ({ ...j, isEmergency: false, timer: 0 })));
      addAlert(`EMERGENCY CLEAR: Resuming normal adaptive operations.`, 'INFO');
    }, 15000); // 15s clear path window
  };

  const addAlert = (msg: string, severity: TrafficAlert['severity']) => {
    setAlerts(prev => [{ 
      id: Date.now().toString(), 
      message: msg, 
      severity, 
      timestamp: new Date().toLocaleTimeString() 
    }, ...prev].slice(0, 10));
  };

  return (
    <div className={`flex h-screen bg-slate-950 font-sans text-slate-200 transition-all duration-1000 ${emergencyActive ? 'bg-red-950/30' : ''}`}>
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-900/80 backdrop-blur-xl z-20">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 ${emergencyActive ? 'border-red-500 shadow-[0_0_15px_red]' : ''}`}>
               <i className={`fas ${currentView === 'SIMULATOR' ? 'fa-microchip' : 'fa-compass'} text-2xl ${emergencyActive ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`}></i>
            </div>
            <div>
              <h1 className="text-xl font-black uppercase tracking-tighter">Hyderabad Tactical Grid</h1>
              <p className="text-[10px] font-mono text-slate-500">
                {emergencyActive ? '!!! EMERGENCY CLEAR PATH IN PROGRESS !!!' : `HITEC CITY - CYBER TOWERS JUNCTION • REAL-TIME ${currentView}`}
              </p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <div className={`bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl flex items-center gap-3 ${emergencyActive ? 'hidden' : ''}`}>
               <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
               <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Logic: 5s Cycle Mode</span>
            </div>
            {emergencyActive && (
              <div className="bg-red-500/10 border border-red-500/40 px-4 py-2 rounded-xl flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-ping"></div>
                <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Priority Override Active</span>
              </div>
            )}
          </div>
        </header>

        <section className="flex-1 overflow-hidden relative">
          {currentView === 'SIMULATOR' && (
            <div className="p-8 h-full w-full flex flex-col gap-6">
              <div className="flex-1 min-h-0">
                <TrafficSimulator junctions={junctions} />
              </div>
              <div className="grid grid-cols-4 gap-4">
                {junctions.map(j => (
                  <div key={j.id} className={`bg-slate-900/50 border transition-all duration-500 p-4 rounded-2xl ${j.isEmergency ? 'border-red-500 bg-red-500/10' : j.vehicleCount >= 10 ? 'border-amber-500/50 bg-amber-500/5' : 'border-white/5'}`}>
                    <p className={`text-[9px] font-black uppercase mb-1 ${j.isEmergency ? 'text-red-400' : 'text-slate-500'}`}>{j.name.split(' ')[0]}</p>
                    <div className="flex justify-between items-center">
                      <div className={`w-3 h-3 rounded-full transition-all ${
                        j.signalState === SignalState.GREEN ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 
                        j.signalState === SignalState.YELLOW ? 'bg-amber-500 shadow-[0_0_10px_#f59e0b]' :
                        'bg-rose-500 shadow-[0_0_10px_#f43f5e]'
                      }`}></div>
                      <div className="text-right">
                        <span className="text-lg font-black font-mono block leading-none">{j.timer}s</span>
                        <span className={`text-[8px] font-bold ${j.vehicleCount >= 10 ? 'text-amber-400' : 'text-slate-500'}`}>{j.vehicleCount} Vehicles</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {currentView === 'GEOGRAPHIC_MAP' && <GeographicView junctions={junctions} triggerEmergency={triggerEmergency} />}
          {currentView === 'TACTICAL_MAP' && <div className="p-8 h-full overflow-y-auto"><TacticalMap junctions={junctions} triggerEmergency={triggerEmergency} /></div>}
          {currentView === 'POLICE_TERMINAL' && <div className="p-8 h-full overflow-y-auto"><PoliceTerminal junctions={junctions} onOverride={handleManualOverride} /></div>}
          {currentView === 'CITIZEN_APP' && <div className="p-8 h-full overflow-y-auto"><CitizenApp junctions={junctions} alerts={alerts} /></div>}
        </section>

        <footer className="h-10 bg-black/90 backdrop-blur-md border-t border-white/5 flex items-center px-6 overflow-hidden z-20">
          <div className="flex gap-16 animate-marquee whitespace-nowrap">
            <span className="text-[10px] text-slate-600 font-mono italic uppercase tracking-widest">
              SYSTEM STATUS: {emergencyActive ? 'EMERGENCY OVERRIDE' : 'ADAPTIVE CYCLE 5s'} // THRESHOLD: 10 CARS // MODE: SINGLE-GREEN
            </span>
            {alerts.map(a => (
              <span key={a.id} className={`text-[10px] font-bold uppercase ${a.severity === 'EMERGENCY' ? 'text-red-500 font-black' : 'text-slate-400'}`}>
                &bull; {a.message}
              </span>
            ))}
          </div>
        </footer>
      </main>

      <style>{`
        @keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
        .animate-marquee { animation: marquee 35s linear infinite; }
      `}</style>
    </div>
  );
};

export default App;
