export type UserRole = 'Admin' | 'Operator' | 'Viewer';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  avatar?: string;
}

export type DeviceType = 'Android' | 'USB Camera' | 'IP Camera' | 'ESP32 Camera' | 'Laptop Camera';

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  status: 'Online' | 'Offline';
  battery?: number;
  resolution: string;
  fps: number;
  ipAddress: string;
  bluetoothId: string;
  lastConnected: string;
}

export type HazardType = 'Fire' | 'Smoke' | 'Explosion' | 'Spark';

export interface Incident {
  id: string;
  cameraId: string;
  cameraName: string;
  type: HazardType;
  confidence: number;
  bbox: [number, number, number, number]; // [x, y, w, h] normalized
  timestamp: string;
  snapshotUrl: string;
  status: 'Unresolved' | 'Verified' | 'False Alarm';
}

export interface TelemetryData {
  fps: number;
  latencyMs: number;
  cpuUsage: number;
  ramUsage: number;
  gpuUsage?: number;
  temp: number;
  modelName: string;
  pingMs?: number;
}

export interface SystemSettings {
  confidenceThreshold: number;
  fpsLimit: number;
  resolution: string;
  selectedModel: string;
  alarmSound: boolean;
  autoEmailAlert: boolean;
  telegramWebhook: string;
  discordWebhook: string;
  customWebhook: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'AI';
  module: string;
  message: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'devices'
  | 'qr-pairing'
  | 'cameras'
  | 'ai-detection'
  | 'alarm'
  | 'history'
  | 'analytics'
  | 'users'
  | 'logs'
  | 'settings';
