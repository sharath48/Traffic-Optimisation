
import React, { useEffect, useRef, useState } from 'react';
import { SignalState, Junction } from '../types';

interface TrafficSimulatorProps {
  junctions: Junction[];
}

interface Car {
  id: number;
  x: number;
  y: number;
  speed: number;
  color: string;
  lane: number;
  direction: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
  targetSpeed: number;
  length: number;
}

const TrafficSimulator: React.FC<TrafficSimulatorProps> = ({ junctions }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const carIdRef = useRef(0);

  const colors = ['#3b82f6', '#f59e0b', '#ef4444', '#10b981', '#ffffff', '#6366f1'];
  const ROAD_WIDTH = 120;
  const CAR_WIDTH = 16;
  const CAR_LENGTH = 28;
  const SAFE_DISTANCE = 10;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const update = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      // Spawn logic based on actual junction density if possible, or random
      if (Math.random() < 0.08) {
        const directions: ('NORTH' | 'SOUTH' | 'EAST' | 'WEST')[] = ['NORTH', 'SOUTH', 'EAST', 'WEST'];
        const dir = directions[Math.floor(Math.random() * 4)];
        const lane = Math.floor(Math.random() * 2);
        
        let newCar: Car = {
          id: carIdRef.current++,
          x: 0,
          y: 0,
          speed: 2 + Math.random() * 1.5,
          targetSpeed: 2 + Math.random() * 1.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          lane,
          direction: dir,
          length: CAR_LENGTH + (Math.random() * 12 - 6)
        };

        if (dir === 'NORTH') { newCar.x = centerX + (lane === 0 ? 15 : 45); newCar.y = height + 50; }
        if (dir === 'SOUTH') { newCar.x = centerX - (lane === 0 ? 15 : 45); newCar.y = -50; }
        if (dir === 'EAST') { newCar.x = -50; newCar.y = centerY + (lane === 0 ? 15 : 45); }
        if (dir === 'WEST') { newCar.x = width + 50; newCar.y = centerY - (lane === 0 ? 15 : 45); }

        setCars(prev => {
          // Prevent spawning on top of another car
          const tooClose = prev.some(c => Math.abs(c.x - newCar.x) < 20 && Math.abs(c.y - newCar.y) < 50);
          return tooClose ? prev : [...prev, newCar];
        });
      }

      setCars(prev => {
        return prev.map(car => {
          let currentSpeed = car.targetSpeed;
          
          const getSignal = (dir: string) => {
            const map: Record<string, string> = { 'NORTH': 'LN-NORTH', 'SOUTH': 'LN-SOUTH', 'EAST': 'LN-EAST', 'WEST': 'LN-WEST' };
            return junctions.find(j => j.id === map[dir])?.signalState || SignalState.RED;
          };

          const signal = getSignal(car.direction);

          // 1. Signal Stopping Logic
          if (signal !== SignalState.GREEN) {
            const stopMargin = 15;
            if (car.direction === 'NORTH' && car.y > centerY + ROAD_WIDTH/2 + stopMargin && car.y < centerY + ROAD_WIDTH/2 + 80) currentSpeed = 0;
            if (car.direction === 'SOUTH' && car.y < centerY - ROAD_WIDTH/2 - stopMargin && car.y > centerY - ROAD_WIDTH/2 - 80) currentSpeed = 0;
            if (car.direction === 'EAST' && car.x < centerX - ROAD_WIDTH/2 - stopMargin && car.x > centerX - ROAD_WIDTH/2 - 80) currentSpeed = 0;
            if (car.direction === 'WEST' && car.x > centerX + ROAD_WIDTH/2 + stopMargin && car.x < centerX + ROAD_WIDTH/2 + 80) currentSpeed = 0;
          }

          // 2. Proactive Collision Avoidance (Bumper-to-Bumper)
          prev.forEach(other => {
            if (other.id === car.id || other.direction !== car.direction || other.lane !== car.lane) return;
            
            let dist = 999;
            if (car.direction === 'NORTH') dist = car.y - (other.y + other.length/2 + car.length/2);
            else if (car.direction === 'SOUTH') dist = other.y - (car.y + car.length/2 + other.length/2);
            else if (car.direction === 'EAST') dist = other.x - (car.x + car.length/2 + other.length/2);
            else if (car.direction === 'WEST') dist = car.x - (other.x + other.length/2 + car.length/2);

            if (dist > 0 && dist < SAFE_DISTANCE + 20) {
                // Smooth deceleration
                currentSpeed = Math.min(currentSpeed, other.speed * 0.9);
            }
            if (dist > 0 && dist < SAFE_DISTANCE) {
                // Hard stop
                currentSpeed = 0;
            }
          });

          const newCar = { ...car, speed: currentSpeed };
          if (car.direction === 'NORTH') newCar.y -= currentSpeed;
          if (car.direction === 'SOUTH') newCar.y += currentSpeed;
          if (car.direction === 'EAST') newCar.x += currentSpeed;
          if (car.direction === 'WEST') newCar.x -= currentSpeed;

          return newCar;
        }).filter(car => car.x > -100 && car.x < width + 100 && car.y > -100 && car.y < height + 100);
      });

      // Rendering Logic
      ctx.fillStyle = '#14532d'; 
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#262626';
      ctx.fillRect(centerX - ROAD_WIDTH / 2, 0, ROAD_WIDTH, height);
      ctx.fillRect(0, centerY - ROAD_WIDTH / 2, width, ROAD_WIDTH);

      // Lane Markings
      ctx.strokeStyle = '#fbbf24';
      ctx.setLineDash([15, 15]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX, 0); ctx.lineTo(centerX, height);
      ctx.moveTo(0, centerY); ctx.lineTo(width, centerY);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.setLineDash([]);
      ctx.lineWidth = 3;
      ctx.strokeRect(centerX - ROAD_WIDTH / 2, centerY - ROAD_WIDTH / 2, ROAD_WIDTH, ROAD_WIDTH);

      // Stop lines
      ctx.beginPath();
      ctx.moveTo(centerX - ROAD_WIDTH/2, centerY - ROAD_WIDTH/2 - 5); ctx.lineTo(centerX + ROAD_WIDTH/2, centerY - ROAD_WIDTH/2 - 5);
      ctx.moveTo(centerX - ROAD_WIDTH/2, centerY + ROAD_WIDTH/2 + 5); ctx.lineTo(centerX + ROAD_WIDTH/2, centerY + ROAD_WIDTH/2 + 5);
      ctx.moveTo(centerX - ROAD_WIDTH/2 - 5, centerY - ROAD_WIDTH/2); ctx.lineTo(centerX - ROAD_WIDTH/2 - 5, centerY + ROAD_WIDTH/2);
      ctx.moveTo(centerX + ROAD_WIDTH/2 + 5, centerY - ROAD_WIDTH/2); ctx.lineTo(centerX + ROAD_WIDTH/2 + 5, centerY + ROAD_WIDTH/2);
      ctx.stroke();

      // Signals
      junctions.forEach(j => {
        const map: Record<string, {x: number, y: number}> = {
          'LN-NORTH': { x: centerX + 45, y: centerY + ROAD_WIDTH/2 + 25 },
          'LN-SOUTH': { x: centerX - 45, y: centerY - ROAD_WIDTH/2 - 25 },
          'LN-EAST': { x: centerX - ROAD_WIDTH/2 - 25, y: centerY + 45 },
          'LN-WEST': { x: centerX + ROAD_WIDTH/2 + 25, y: centerY - 45 }
        };
        const pos = map[j.id];
        if (pos) {
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.roundRect(pos.x - 12, pos.y - 12, 24, 24, 4);
          ctx.fill();
          ctx.fillStyle = j.signalState === SignalState.GREEN ? '#22c55e' : j.signalState === SignalState.YELLOW ? '#eab308' : '#ef4444';
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Cars
      cars.forEach(car => {
        ctx.save();
        ctx.translate(car.x, car.y);
        const angle = car.direction === 'NORTH' ? 0 : car.direction === 'SOUTH' ? Math.PI : car.direction === 'EAST' ? Math.PI/2 : -Math.PI/2;
        ctx.rotate(angle);
        
        ctx.fillStyle = car.color;
        ctx.beginPath();
        ctx.roundRect(-CAR_WIDTH/2, -car.length/2, CAR_WIDTH, car.length, 4);
        ctx.fill();
        
        // Windows
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(-CAR_WIDTH/2 + 2, -car.length/2 + 5, CAR_WIDTH - 4, 8);
        
        ctx.restore();
      });

      animationId = requestAnimationFrame(update);
    };

    const handleResize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    update();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [junctions, cars]);

  return (
    <div className="w-full h-full bg-slate-950 rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 relative">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute top-6 right-6 bg-slate-900/80 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white/10 shadow-2xl">
        <p className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.2em] mb-1">Grid Telemetry</p>
        <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{cars.length}</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Vehicles</span>
        </div>
      </div>
    </div>
  );
};

export default TrafficSimulator;
