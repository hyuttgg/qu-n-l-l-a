import React, { useState } from 'react';
import { 
  Camera, 
  Flame, 
  Eye, 
  Sliders, 
  Maximize2, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  Activity,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { Device, Incident, TelemetryData } from '../../types';
import { WebCamStreamer } from './WebCamStreamer';

interface CameraManagerViewProps {
  devices: Device[];
  incidents: Incident[];
  telemetry: TelemetryData;
  liveStreamFrame: string | null;
}

export const CameraManagerView: React.FC<CameraManagerViewProps> = ({
  devices,
  incidents,
  telemetry,
  liveStreamFrame,
}) => {
  const [selectedCameraId, setSelectedCameraId] = useState<string>(devices[0]?.id || 'cam-01');

  const selectedCam = devices.find(d => d.id === selectedCameraId) || devices[0];
  const activeDetections = incidents.filter(i => i.cameraId === selectedCam?.id && i.status === 'Unresolved');

  return (
    <div className="space-y-6">
      {/* Phone / Browser Live Camera Capture Streamer */}
      <WebCamStreamer />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Camera Manager & AI Inference Matrix</h2>
          <p className="text-xs text-slate-400">Live 416x416 frame matrix with low-CPU bounding box HUD overlay</p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            MODEL: {telemetry.modelName || 'YOLOv8n-ONNX'}
          </span>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Video Viewport (2 Columns) */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
              <h3 className="text-sm font-bold text-white uppercase">{selectedCam?.name}</h3>
            </div>
            <div className="text-xs font-mono text-slate-400">
              RES: {selectedCam?.resolution} | {selectedCam?.fps} FPS
            </div>
          </div>

          {/* Viewport Frame */}
          <div className="aspect-video w-full rounded-2xl bg-black border border-slate-800 relative overflow-hidden flex items-center justify-center">
            {liveStreamFrame ? (
              <img
                src={liveStreamFrame}
                alt="AI Feed"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center p-8">
                <Camera className="w-12 h-12 text-slate-600 mx-auto animate-pulse mb-2" />
                <p className="text-xs text-slate-400 font-mono">Camera Feed Signal Syncing...</p>
              </div>
            )}

            {/* AI HUD Telemetry Box */}
            <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700 text-[10px] font-mono space-y-1">
              <div className="text-amber-400 font-bold flex items-center gap-1">
                <Zap className="w-3 h-3" /> LATENCY: {telemetry.latencyMs}ms
              </div>
              <div className="text-slate-300">INFERENCE: 14.2ms</div>
              <div className="text-slate-300">CPU LOAD: {telemetry.cpuUsage.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* Camera List Selector */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Select Live Stream Source</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {devices.map((cam) => (
              <button
                key={cam.id}
                onClick={() => setSelectedCameraId(cam.id)}
                className={`w-full p-3 rounded-xl border text-left transition-all ${
                  selectedCameraId === cam.id
                    ? 'bg-orange-950/60 border-orange-500/80 shadow-md shadow-orange-950/50'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white">{cam.name}</span>
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold ${
                    cam.status === 'Online' ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-500'
                  }`}>
                    {cam.status}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                  <span>{cam.type}</span>
                  <span>{cam.resolution}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
