import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  HardDrive, 
  Wifi, 
  Volume2, 
  VolumeX, 
  User as UserIcon, 
  LogOut, 
  Radio, 
  Zap,
  Flame
} from 'lucide-react';
import { TelemetryData, User } from '../../types';

interface HeaderStatusProps {
  telemetry: TelemetryData;
  currentUser: User | null;
  onLogout: () => void;
  onTriggerTestAlarm: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

export const HeaderStatus: React.FC<HeaderStatusProps> = ({
  telemetry,
  currentUser,
  onLogout,
  onTriggerTestAlarm,
  soundEnabled,
  setSoundEnabled,
}) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 glass-panel border-b border-slate-800/80 px-6 flex items-center justify-between z-10">
      {/* Telemetry Pills */}
      <div className="flex items-center space-x-3 text-xs font-mono">
        {/* CPU Load */}
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>CPU:</span>
          <span className={`font-bold ${telemetry.cpuUsage > 75 ? 'text-red-400' : 'text-emerald-400'}`}>
            {telemetry.cpuUsage.toFixed(1)}%
          </span>
        </div>

        {/* RAM Usage */}
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300">
          <HardDrive className="w-3.5 h-3.5 text-purple-400" />
          <span>RAM:</span>
          <span className="font-bold text-slate-200">{telemetry.ramUsage.toFixed(1)}%</span>
        </div>

        {/* AI Inference FPS */}
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>AI FPS:</span>
          <span className="font-bold text-amber-400">{telemetry.fps}</span>
        </div>

        {/* Latency / Ping */}
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300">
          <Wifi className="w-3.5 h-3.5 text-emerald-400" />
          <span>LATENCY:</span>
          <span className="font-bold text-slate-200">{telemetry.latencyMs}ms</span>
        </div>
      </div>

      {/* Center Alarm Controls */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onTriggerTestAlarm}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 text-red-300 text-xs font-semibold tracking-wide transition-all shadow-md shadow-red-950/50"
        >
          <Flame className="w-3.5 h-3.5 text-red-400 animate-bounce" />
          <span>TEST SIREN ALARM</span>
        </button>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-2 rounded-lg border transition-all ${
            soundEnabled
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
              : 'bg-slate-800 border-slate-700 text-slate-500'
          }`}
          title={soundEnabled ? 'Siren Muted' : 'Siren Sound Enabled'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Right Controls: Clock & User Info */}
      <div className="flex items-center space-x-4">
        <div className="text-right hidden sm:block">
          <div className="text-xs font-mono font-bold text-slate-200">
            {time.toLocaleTimeString()}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            {time.toLocaleDateString()}
          </div>
        </div>

        {/* User Account Menu */}
        {currentUser ? (
          <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-orange-400 font-bold text-xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-semibold text-slate-200">{currentUser.name}</p>
                <p className="text-[10px] text-slate-500">{currentUser.role}</p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-red-950/60 border border-slate-700 hover:border-red-800 text-slate-400 hover:text-red-300 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-xs text-amber-400 font-mono">Guest Mode</div>
        )}
      </div>
    </header>
  );
};
