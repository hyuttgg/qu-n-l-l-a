import React from 'react';
import { 
  Camera, 
  Flame, 
  CheckCircle2, 
  XCircle, 
  Cpu, 
  HardDrive, 
  Thermometer, 
  Zap, 
  Activity, 
  Layers, 
  Maximize2,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { Device, Incident, TelemetryData } from '../../types';

interface DashboardViewProps {
  devices: Device[];
  incidents: Incident[];
  telemetry: TelemetryData;
  liveStreamFrame: string | null;
  onNavigateToCameras: () => void;
  onNavigateToHistory: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  devices,
  incidents,
  telemetry,
  liveStreamFrame,
  onNavigateToCameras,
  onNavigateToHistory,
}) => {
  const onlineCameras = devices.filter(d => d.status === 'Online').length;
  const offlineCameras = devices.filter(d => d.status === 'Offline').length;
  const fireIncidents = incidents.filter(i => i.type === 'Fire');
  const unresolvedFireIncidents = fireIncidents.filter(i => i.status === 'Unresolved').length;

  return (
    <div className="space-y-6">
      {/* Top 3D Glass Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {/* Total Cameras */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 glass-card-hover">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Cameras</span>
            <Camera className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">{devices.length}</div>
          <div className="text-[10px] text-slate-500 mt-1 font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            Android / USB / IP
          </div>
        </div>

        {/* Online Cameras */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 glass-card-hover">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Online Status</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono">{onlineCameras}</div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            {offlineCameras} Offline
          </div>
        </div>

        {/* Fire Incidents */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 glass-card-hover relative overflow-hidden">
          {unresolvedFireIncidents > 0 && (
            <div className="absolute top-0 right-0 w-16 h-16 bg-red-600/20 rounded-full blur-xl animate-pulse" />
          )}
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Fire Incidents</span>
            <Flame className="w-4 h-4 text-red-500 animate-bounce" />
          </div>
          <div className="text-2xl font-extrabold text-red-400 font-mono">{unresolvedFireIncidents}</div>
          <div className="text-[10px] text-red-300/80 mt-1 font-mono">
            {fireIncidents.length} Total Fire Alerts
          </div>
        </div>

        {/* AI Inference FPS */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 glass-card-hover">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">AI FPS Target</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400 font-mono">{telemetry.fps}</div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            Latency: {telemetry.latencyMs}ms
          </div>
        </div>

        {/* Temperature */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 glass-card-hover">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">CPU Temp</span>
            <Thermometer className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-200 font-mono">{telemetry.temp}°C</div>
          <div className="text-[10px] text-slate-500 mt-1 font-mono">Normal Operational</div>
        </div>

        {/* YOLO Model */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 glass-card-hover">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Model Core</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-sm font-bold text-slate-200 font-mono truncate">YOLOv8n</div>
          <div className="text-[10px] text-purple-300 mt-1 font-mono">ONNX CPU 6.2MB</div>
        </div>
      </div>

      {/* Main Section: 3D Live Feed & Active Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Primary Camera View (2 Columns) */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800 relative">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              <h2 className="text-sm font-bold text-slate-200 tracking-wide uppercase">
                Primary Camera Feed - Factory Floor 1 (Android)
              </h2>
            </div>
            <button
              onClick={onNavigateToCameras}
              className="text-xs text-orange-400 hover:underline flex items-center gap-1 font-medium"
            >
              <span>View All Cameras</span>
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Video Container */}
          <div className="aspect-video w-full rounded-xl bg-black/90 border border-slate-800 relative overflow-hidden flex items-center justify-center shadow-inner">
            {liveStreamFrame ? (
              <img
                src={liveStreamFrame}
                alt="AI Primary Live Feed"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center p-6">
                <Flame className="w-12 h-12 text-orange-500/60 mx-auto animate-pulse mb-2" />
                <p className="text-xs text-slate-400 font-mono">Receiving Real-Time AI Stream...</p>
              </div>
            )}

            {/* Bounding Box HUD Overlay */}
            <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 text-[10px] font-mono text-slate-300 flex items-center gap-3">
              <span>RES: 416x416</span>
              <span>BITRATE: 1.2 Mbps</span>
              <span>CPU: {telemetry.cpuUsage.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Side Panel: Recent Incident Alerts */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-200 tracking-wide uppercase flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span>Live Hazard Alerts</span>
              </h3>
              <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                unresolvedFireIncidents > 0 
                  ? 'text-red-400 bg-red-950/60 border-red-800 animate-pulse'
                  : 'text-emerald-400 bg-emerald-950/60 border-emerald-800'
              }`}>
                {unresolvedFireIncidents} Active Fire
              </span>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {fireIncidents.length === 0 ? (
                <div className="p-6 text-center text-slate-500 font-mono text-xs">
                  <ShieldCheck className="w-10 h-10 text-emerald-500/60 mx-auto mb-2" />
                  <p className="text-slate-300 font-bold">Không Có Cảnh Báo Lửa</p>
                  <p className="text-[11px] text-slate-500 mt-1">Hệ thống đang hoạt động an toàn</p>
                </div>
              ) : (
                fireIncidents.slice(0, 4).map((inc) => (
                  <div
                    key={inc.id}
                    className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-red-500/50 transition-all flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-lg bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400">
                        <Flame className="w-5 h-5 animate-pulse" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200">🔥 Fire Hazard Detected</p>
                        <p className="text-[10px] text-slate-400">{inc.cameraName}</p>
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <p className="text-xs font-bold text-red-400">{(inc.confidence * 100).toFixed(0)}%</p>
                      <p className="text-[9px] text-slate-500">{new Date(inc.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            onClick={onNavigateToHistory}
            className="w-full mt-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors text-center"
          >
            Open Full Incident Log & Analytics →
          </button>
        </div>
      </div>
    </div>
  );
};
