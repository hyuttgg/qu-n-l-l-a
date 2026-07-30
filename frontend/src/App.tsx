import React, { useState, useEffect } from 'react';
import { GlassCanvas } from './components/3d/GlassCanvas';
import { Sidebar } from './components/layout/Sidebar';
import { HeaderStatus } from './components/layout/HeaderStatus';
import { LoginModal } from './components/auth/LoginModal';
import { DashboardView } from './components/dashboard/DashboardView';
import { DeviceManagerView } from './components/device/DeviceManagerView';
import { CameraManagerView } from './components/camera/CameraManagerView';
import { AlarmOverlay } from './components/alarm/AlarmOverlay';
import { HistoryView } from './components/history/HistoryView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { UserManagementView } from './components/users/UserManagementView';
import { SystemLogsView } from './components/logs/SystemLogsView';
import { SettingsView } from './components/settings/SettingsView';
import { api, socket } from './services/api';
import { ActiveTab, Device, Incident, SystemLog, SystemSettings, TelemetryData, User } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: 'u-1',
    username: 'admin',
    name: 'System Admin',
    role: 'Admin',
    email: 'admin@firedetect.ai'
  });
  const [showLoginModal, setShowLoginModal] = useState(false);

  // System State
  const [devices, setDevices] = useState<Device[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    confidenceThreshold: 0.80,
    fpsLimit: 10,
    resolution: '416x416',
    selectedModel: 'YOLOv8n CPU (ONNX Runtime)',
    alarmSound: true,
    autoEmailAlert: true,
    telegramWebhook: 'https://api.telegram.org/botMock/sendMessage',
    discordWebhook: 'https://discord.com/api/webhooks/mock',
    customWebhook: 'https://hooks.example.com/fire-alert'
  });

  const [telemetry, setTelemetry] = useState<TelemetryData>({
    fps: 10,
    latencyMs: 14.5,
    cpuUsage: 19.4,
    ramUsage: 38.5,
    temp: 41.5,
    modelName: 'YOLOv8n-ONNX'
  });

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liveStreamFrame, setLiveStreamFrame] = useState<string | null>(null);
  const [activeAlarmIncident, setActiveAlarmIncident] = useState<Incident | null>(null);

  // Initial Data Fetch & Socket Listeners
  useEffect(() => {
    // Fetch initial REST data from NestJS/Express Backend
    api.getDevices().then(data => { if (Array.isArray(data)) setDevices(data); }).catch(console.error);
    api.getHistory().then(data => { if (Array.isArray(data)) setIncidents(data); }).catch(console.error);
    api.getLogs().then(data => { if (Array.isArray(data)) setLogs(data); }).catch(console.error);
    api.getUsers().then(data => { if (Array.isArray(data)) setUsers(data); }).catch(console.error);
    api.getSettings().then(data => { if (data && data.selectedModel) setSettings(data); }).catch(console.error);

    // Socket.io Real-time Event Subscriptions
    socket.on('ai:telemetry', (data) => {
      if (data.telemetry) {
        setTelemetry(prev => ({ ...prev, ...data.telemetry }));
      }
      if (data.frameBase64) {
        setLiveStreamFrame(data.frameBase64);
      }
    });

    socket.on('ai:detection', (data) => {
      if (data.incident && data.incident.type === 'Fire') {
        setIncidents(prev => [data.incident, ...prev]);
        if (data.alert) {
          setActiveAlarmIncident(data.incident);
        }
      }
      if (data.telemetry) {
        setTelemetry(prev => ({ ...prev, ...data.telemetry }));
      }
      if (data.frameBase64) {
        setLiveStreamFrame(data.frameBase64);
      }
    });

    socket.on('stream:frame', (data) => {
      // Only set raw frame if liveStreamFrame is not yet set
      if (data.frameBase64) {
        setLiveStreamFrame(prev => prev ? prev : data.frameBase64);
      }
    });

    socket.on('system:log', (log: SystemLog) => {
      setLogs(prev => [log, ...prev]);
    });

    socket.on('settings:update', (updatedSettings: SystemSettings) => {
      setSettings(updatedSettings);
    });

    socket.on('devices:update', (updatedDevices: Device[]) => {
      setDevices(updatedDevices);
    });

    return () => {
      socket.off('ai:telemetry');
      socket.off('ai:detection');
      socket.off('stream:frame');
      socket.off('system:log');
      socket.off('settings:update');
      socket.off('devices:update');
    };
  }, []);

  const handleLoginSuccess = (user: User, token: string) => {
    setCurrentUser(user);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowLoginModal(true);
  };

  const handleAddDevice = async (deviceData: Partial<Device>) => {
    const newDev = await api.registerDevice(deviceData);
    setDevices(prev => [...prev, newDev]);
  };

  const handleGenerateQR = async (name: string, type: string) => {
    return await api.createQRPairSession(name, type);
  };

  const handleClearHistory = async () => {
    await api.clearHistory();
    setIncidents([]);
  };

  const handleSaveSettings = async (newSettings: SystemSettings) => {
    const updated = await api.updateSettings(newSettings);
    setSettings(updated);
  };

  const handleTriggerTestAlarm = async () => {
    await api.triggerTestAlarm();
  };

  return (
    <div className="min-h-screen bg-[#080b11] text-slate-100 flex relative overflow-hidden font-sans">
      {/* 3D Glassmorphism Three.js Canvas Background */}
      <GlassCanvas />

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={currentUser?.role || 'Viewer'}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden z-10">
        {/* Top Header with Live Telemetry */}
        <HeaderStatus
          telemetry={telemetry}
          currentUser={currentUser}
          onLogout={handleLogout}
          onTriggerTestAlarm={handleTriggerTestAlarm}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
        />

        {/* View Switcher */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              devices={devices}
              incidents={incidents}
              telemetry={telemetry}
              liveStreamFrame={liveStreamFrame}
              onNavigateToCameras={() => setActiveTab('cameras')}
              onNavigateToHistory={() => setActiveTab('history')}
            />
          )}

          {activeTab === 'devices' && (
            <DeviceManagerView
              devices={devices}
              onAddDevice={handleAddDevice}
              onGenerateQR={handleGenerateQR}
            />
          )}

          {activeTab === 'qr-pairing' && (
            <DeviceManagerView
              devices={devices}
              onAddDevice={handleAddDevice}
              onGenerateQR={handleGenerateQR}
            />
          )}

          {activeTab === 'cameras' && (
            <CameraManagerView
              devices={devices}
              incidents={incidents}
              telemetry={telemetry}
              liveStreamFrame={liveStreamFrame}
            />
          )}

          {activeTab === 'ai-detection' && (
            <CameraManagerView
              devices={devices}
              incidents={incidents}
              telemetry={telemetry}
              liveStreamFrame={liveStreamFrame}
            />
          )}

          {activeTab === 'alarm' && (
            <DashboardView
              devices={devices}
              incidents={incidents}
              telemetry={telemetry}
              liveStreamFrame={liveStreamFrame}
              onNavigateToCameras={() => setActiveTab('cameras')}
              onNavigateToHistory={() => setActiveTab('history')}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              incidents={incidents}
              onClearHistory={handleClearHistory}
            />
          )}

          {activeTab === 'analytics' && <AnalyticsView />}

          {activeTab === 'users' && (
            <UserManagementView
              users={users}
              currentRole={currentUser?.role || 'Viewer'}
            />
          )}

          {activeTab === 'logs' && <SystemLogsView logs={logs} />}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </main>
      </div>

      {/* Auth Login Modal */}
      {showLoginModal && <LoginModal onLoginSuccess={handleLoginSuccess} />}

      {/* Red Siren Alarm Overlay */}
      <AlarmOverlay
        activeIncident={activeAlarmIncident}
        soundEnabled={soundEnabled}
        onDismiss={() => setActiveAlarmIncident(null)}
      />
    </div>
  );
};
