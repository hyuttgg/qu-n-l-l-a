import React from 'react';
import { 
  Flame, 
  LayoutDashboard, 
  Smartphone, 
  QrCode, 
  Camera, 
  Cpu, 
  BellRing, 
  History, 
  BarChart3, 
  Users, 
  Terminal, 
  Settings,
  ShieldCheck
} from 'lucide-react';
import { ActiveTab, UserRole } from '../../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  userRole: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole }) => {
  const menuItems = [
    { id: 'dashboard', label: '3D Dashboard', icon: LayoutDashboard, module: 'Mod 2' },
    { id: 'devices', label: 'Device Manager', icon: Smartphone, module: 'Mod 3' },
    { id: 'qr-pairing', label: 'QR Pairing', icon: QrCode, module: 'Mod 4' },
    { id: 'cameras', label: 'Camera Manager', icon: Camera, module: 'Mod 5' },
    { id: 'ai-detection', label: 'AI Detection', icon: Cpu, module: 'Mod 6' },
    { id: 'alarm', label: 'Alarm & Siren', icon: BellRing, module: 'Mod 7' },
    { id: 'history', label: 'Incident History', icon: History, module: 'Mod 8' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, module: 'Mod 9' },
    { id: 'users', label: 'User Roles', icon: Users, module: 'Mod 10', requiredRole: 'Admin' },
    { id: 'logs', label: 'System Logs', icon: Terminal, module: 'Mod 11' },
    { id: 'settings', label: 'AI Settings', icon: Settings, module: 'Mod 12' },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800/60 h-screen flex flex-col z-20 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 via-red-500 to-amber-400 p-0.5 shadow-lg shadow-orange-500/30 flex items-center justify-center animate-pulse-slow">
          <div className="w-full h-full bg-[#0b0e14] rounded-[10px] flex items-center justify-center">
            <Flame className="w-6 h-6 text-orange-500 animate-bounce" />
          </div>
        </div>
        <div>
          <h1 className="font-extrabold text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-400 to-amber-200">
            AURA FIRE AI
          </h1>
          <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            CPU 2C/4T OPTIMIZED
          </p>
        </div>
      </div>

      {/* Role Badge */}
      <div className="px-4 py-2 mx-3 my-2 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
        <span className="text-xs text-slate-400 font-medium">Active Privilege:</span>
        <span className={`text-xs px-2 py-0.5 rounded font-semibold font-mono ${
          userRole === 'Admin' ? 'bg-purple-950/80 text-purple-400 border border-purple-800/50' :
          userRole === 'Operator' ? 'bg-amber-950/80 text-amber-400 border border-amber-800/50' :
          'bg-slate-800 text-slate-300'
        }`}>
          {userRole}
        </span>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          if (item.requiredRole === 'Admin' && userRole !== 'Admin') return null;

          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-orange-600/30 to-red-600/20 text-white border border-orange-500/40 shadow-lg shadow-orange-950/40 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-orange-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-900/60 px-1.5 py-0.5 rounded border border-slate-800/80">
                {item.module}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="p-4 border-t border-slate-800/80 text-xs text-slate-500 flex items-center justify-between font-mono">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>v2.4 YOLOv8n</span>
        </div>
        <span>10 FPS</span>
      </div>
    </aside>
  );
};
