import React, { useState } from 'react';
import { Terminal, Filter, RefreshCw, Trash2, Download } from 'lucide-react';
import { SystemLog } from '../../types';

interface SystemLogsViewProps {
  logs: SystemLog[];
}

export const SystemLogsView: React.FC<SystemLogsViewProps> = ({ logs }) => {
  const [filterLevel, setFilterLevel] = useState<string>('ALL');

  const filtered = logs.filter(l => {
    if (filterLevel === 'ALL') return true;
    return l.level === filterLevel;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Live System & AI Console Logs</h2>
          <p className="text-xs text-slate-400 font-mono">Real-time socket events, Bluetooth pair handshake & YOLO stream telemetry</p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-semibold">
          {['ALL', 'INFO', 'AI', 'WARN', 'ERROR'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilterLevel(lvl)}
              className={`px-3 py-1.5 rounded-lg border font-mono transition-all ${
                filterLevel === lvl
                  ? 'bg-orange-600 border-orange-500 text-white font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Viewport */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 bg-black/95 font-mono text-xs max-h-[500px] overflow-y-auto space-y-2">
        {filtered.map((log) => (
          <div key={log.id} className="flex items-start space-x-3 py-1 border-b border-slate-900/60">
            <span className="text-slate-600 flex-shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
              log.level === 'AI' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
              log.level === 'WARN' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
              log.level === 'ERROR' ? 'bg-red-950 text-red-400 border border-red-800' :
              'bg-slate-800 text-cyan-400'
            }`}>
              {log.level}
            </span>
            <span className="text-slate-500 font-semibold">[{log.module}]:</span>
            <span className="text-slate-200">{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
