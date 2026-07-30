import React, { useState } from 'react';
import { 
  Smartphone, 
  Camera, 
  Wifi, 
  Bluetooth, 
  QrCode, 
  Plus, 
  Battery, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw,
  Copy,
  Scan
} from 'lucide-react';
import { Device, DeviceType } from '../../types';

interface DeviceManagerViewProps {
  devices: Device[];
  onAddDevice: (device: Partial<Device>) => void;
  onGenerateQR: (name: string, type: string) => Promise<{ qrCodeData: string; payload: any }>;
}

export const DeviceManagerView: React.FC<DeviceManagerViewProps> = ({
  devices,
  onAddDevice,
  onGenerateQR,
}) => {
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrData, setQRData] = useState<any>(null);
  const [pairingStatus, setPairingStatus] = useState<'idle' | 'scanning' | 'bluetooth_pair' | 'connected'>('idle');
  const [deviceName, setDeviceName] = useState('Android Phone 2');
  const [deviceType, setDeviceType] = useState<DeviceType>('Android');

  const handleGenerateQR = async () => {
    const res = await onGenerateQR(deviceName, deviceType);
    setQRData(res.payload);
    setPairingStatus('idle');
    setShowQRModal(true);
  };

  const simulateAndroidScanFlow = () => {
    setPairingStatus('scanning');
    setTimeout(() => {
      setPairingStatus('bluetooth_pair');
      setTimeout(() => {
        setPairingStatus('connected');
        onAddDevice({
          name: deviceName,
          type: deviceType,
          ipAddress: qrData?.serverIp || '192.168.1.115',
          bluetoothId: qrData?.bluetoothId || 'BT-FIRE-9999'
        });
      }, 1500);
    }, 1500);
  };

  const [qrFormat, setQrFormat] = useState<'https' | 'http' | 'json'>('https');

  const getQRTargetUrl = () => {
    if (!qrData) return '';
    // Use the current browser origin (works on both localhost and Render.com)
    const baseOrigin = window.location.origin;
    const sessionParam = qrData.sessionId || 'live';
    const btParam = qrData.bluetoothId || 'BT-FIRE-0000';

    if (qrFormat === 'https' || qrFormat === 'http') {
      return `${baseOrigin}/connect?session=${sessionParam}&bt=${btParam}`;
    }
    return JSON.stringify(qrData);
  };

  const qrImageSrc = qrData
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(getQRTargetUrl())}`
    : '';

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-wide">Device Manager & QR Pairing</h2>
          <p className="text-xs text-slate-400">Manage Android cameras, USB webcams, ESP32 modules & Bluetooth pairing</p>
        </div>

        <button
          onClick={handleGenerateQR}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold text-xs shadow-lg shadow-orange-950/50 transition-all"
        >
          <QrCode className="w-4 h-4" />
          <span>Generate Pairing QR</span>
        </button>
      </div>

      {/* Device Grid */}
      {devices.length === 0 ? (
        <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center col-span-full">
          <Smartphone className="w-12 h-12 text-orange-500/60 mx-auto mb-3 animate-pulse" />
          <h3 className="text-base font-bold text-slate-200 mb-1">Chưa Có Thiết Bị Nào Kết Nối</h3>
          <p className="text-xs text-slate-400 mb-4 font-mono">Bấm nút "Generate Pairing QR" ở góc trên để mở và kết nối điện thoại di động real-time!</p>
          <button
            onClick={handleGenerateQR}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs"
          >
            <QrCode className="w-4 h-4" />
            <span>Tạo Mã QR Kết Nối Điện Thoại</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {devices.map((device) => (
            <div
              key={device.id}
              className="glass-panel p-5 rounded-2xl border border-slate-800 glass-card-hover relative"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-orange-400">
                    {device.type === 'Android' ? <Smartphone className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">{device.name}</h3>
                    <p className="text-[10px] font-mono text-slate-400">{device.type}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                  device.status === 'Online'
                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/80'
                    : 'bg-slate-800 text-slate-500'
                }`}>
                  {device.status}
                </span>
              </div>

              {/* Spec details */}
              <div className="space-y-2 pt-3 border-t border-slate-800 text-xs font-mono text-slate-400">
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5"><Wifi className="w-3.5 h-3.5 text-cyan-400" /> IP Address:</span>
                  <span className="text-slate-200">{device.ipAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5"><Bluetooth className="w-3.5 h-3.5 text-blue-400" /> Bluetooth ID:</span>
                  <span className="text-slate-200">{device.bluetoothId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5"><Battery className="w-3.5 h-3.5 text-emerald-400" /> Battery:</span>
                  <span className="text-slate-200">{device.battery ?? 100}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Pairing Modal */}
      {showQRModal && qrData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl border border-slate-700 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-orange-500" />
              QR Bluetooth Pairing Code
            </h3>
            <p className="text-xs text-slate-400 mb-3">Scan with Phone Camera to open Mobile Streamer page</p>

            {/* Format Switcher */}
            <div className="flex items-center justify-center space-x-1.5 mb-4">
              <button
                type="button"
                onClick={() => setQrFormat('https')}
                className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all ${
                  qrFormat === 'https'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                🔒 HTTPS (Live Camera)
              </button>
              <button
                type="button"
                onClick={() => setQrFormat('http')}
                className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all ${
                  qrFormat === 'http'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-950/50'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                🌐 HTTP
              </button>
              <button
                type="button"
                onClick={() => setQrFormat('json')}
                className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all ${
                  qrFormat === 'json'
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-950/50'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                📦 JSON
              </button>
            </div>

            {/* Real Scannable 2D QR Code Matrix Image */}
            <div className="bg-white p-4 rounded-2xl w-60 h-60 mx-auto flex flex-col items-center justify-center text-center shadow-2xl mb-3 border-2 border-orange-500">
              <img
                src={qrImageSrc}
                alt="Scannable 2D QR Code"
                className="w-52 h-52 object-contain rounded-lg"
              />
            </div>

            {/* Direct URL Link Box */}
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs font-mono text-slate-300 space-y-1 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">DIRECT URL:</span>
                <button
                  onClick={() => navigator.clipboard.writeText(getQRTargetUrl())}
                  className="text-blue-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="text-orange-400 truncate text-[11px] select-all">
                {getQRTargetUrl()}
              </div>
            </div>

            {/* Simulator Interactive Buttons */}
            {pairingStatus === 'idle' && (
              <button
                onClick={simulateAndroidScanFlow}
                className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <Scan className="w-4 h-4" />
                Simulate Android Phone Scanning QR
              </button>
            )}

            {pairingStatus === 'scanning' && (
              <div className="p-3 bg-blue-950/80 border border-blue-800 text-blue-300 text-xs rounded-xl flex items-center gap-2 justify-center font-mono">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Android Camera Scanning QR Payload...</span>
              </div>
            )}

            {pairingStatus === 'bluetooth_pair' && (
              <div className="p-3 bg-amber-950/80 border border-amber-800 text-amber-300 text-xs rounded-xl flex items-center gap-2 justify-center font-mono">
                <Bluetooth className="w-4 h-4 animate-bounce" />
                <span>Pairing Bluetooth ({qrData.bluetoothId}) & Handshaking Socket...</span>
              </div>
            )}

            {pairingStatus === 'connected' && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-center gap-2 justify-center font-mono">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Device Successfully Paired & Live Streaming!</span>
              </div>
            )}

            <button
              onClick={() => setShowQRModal(false)}
              className="w-full mt-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
