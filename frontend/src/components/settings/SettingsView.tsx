import React, { useState } from 'react';
import { Settings, Sliders, Bell, Cpu, Save, ShieldCheck } from 'lucide-react';
import { SystemSettings } from '../../types';

interface SettingsViewProps {
  settings: SystemSettings;
  onSaveSettings: (settings: SystemSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSaveSettings }) => {
  const [formData, setFormData] = useState<SystemSettings>(settings);
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">AI Platform System Settings</h2>
        <p className="text-xs text-slate-400">Configure CPU inference parameters, confidence thresholds & multi-channel webhooks</p>
      </div>

      {savedMessage && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          <span>System Settings Updated & Synced to AI Engine!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* AI Parameters */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-orange-400" />
            AI Core & Inference Tuning
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Fire Alarm Confidence Threshold: <span className="text-orange-400 font-bold">{Math.round(formData.confidenceThreshold * 100)}%</span>
            </label>
            <input
              type="range"
              min="0.5"
              max="0.95"
              step="0.05"
              value={formData.confidenceThreshold}
              onChange={(e) => setFormData({ ...formData, confidenceThreshold: parseFloat(e.target.value) })}
              className="w-full accent-orange-500 bg-slate-800"
            />
            <p className="text-[10px] text-slate-500 mt-1">Triggers emergency siren when detection confidence exceeds this value.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Target Processing FPS Limit: <span className="text-amber-400 font-bold">{formData.fpsLimit} FPS</span>
            </label>
            <input
              type="range"
              min="2"
              max="30"
              step="1"
              value={formData.fpsLimit}
              onChange={(e) => setFormData({ ...formData, fpsLimit: parseInt(e.target.value) })}
              className="w-full accent-amber-500 bg-slate-800"
            />
            <p className="text-[10px] text-slate-500 mt-1">Recommended 5-10 FPS for 2-core 4-thread CPU optimization.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">AI Model Selection</label>
            <select
              value={formData.selectedModel}
              onChange={(e) => setFormData({ ...formData, selectedModel: e.target.value })}
              className="w-full py-2 px-3 rounded-xl glass-input text-xs"
            >
              <option value="YOLOv8n CPU (ONNX Runtime)">YOLOv8n CPU (ONNX Runtime - Recommended 6MB)</option>
              <option value="YOLOv8s PyTorch CPU">YOLOv8s PyTorch (Higher Accuracy 22MB)</option>
              <option value="Nano-FireNet CPU">Nano-FireNet CPU (Ultra-Fast 3.5MB)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Input Resolution</label>
            <select
              value={formData.resolution}
              onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
              className="w-full py-2 px-3 rounded-xl glass-input text-xs"
            >
              <option value="416x416">416x416 (Balanced Speed & Accuracy)</option>
              <option value="320x320">320x320 (Maximum CPU Efficiency)</option>
              <option value="512x512">512x512 (High Resolution)</option>
            </select>
          </div>
        </div>

        {/* Webhooks & Alerts */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Bell className="w-4 h-4 text-red-400" />
            Alerts & Notification Channels
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Telegram Bot Webhook URL</label>
            <input
              type="text"
              value={formData.telegramWebhook}
              onChange={(e) => setFormData({ ...formData, telegramWebhook: e.target.value })}
              className="w-full py-2 px-3 rounded-xl glass-input text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Discord Webhook URL</label>
            <input
              type="text"
              value={formData.discordWebhook}
              onChange={(e) => setFormData({ ...formData, discordWebhook: e.target.value })}
              className="w-full py-2 px-3 rounded-xl glass-input text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-950/80"
          >
            <Save className="w-4 h-4" />
            Save Platform Settings
          </button>
        </div>
      </form>
    </div>
  );
};
