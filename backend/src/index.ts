import express, { Request, Response } from 'express';
import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import selfsigned from 'selfsigned';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const HTTPS_PORT = Number(process.env.HTTPS_PORT) || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'ai_fire_detection_secret_key_2026';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://admin:BG4WXoSyqROyHTnp@cluster0.t0koc80.mongodb.net/fire_detection?retryWrites=true&w=majority&appName=Cluster0';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve static frontend build files in production (for Render.com single-port deployment)
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  maxHttpBufferSize: 1e7
});

async function getOrCreateTLSCert(): Promise<{ key: string; cert: string }> {
  const certPath = path.join(__dirname, '../cert.pem');
  const keyPath = path.join(__dirname, '../key.pem');

  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    return {
      key: fs.readFileSync(keyPath, 'utf8'),
      cert: fs.readFileSync(certPath, 'utf8')
    };
  }

  const pems: any = await (selfsigned as any).generate([{ name: 'commonName', value: '192.168.0.100' }], { days: 3650 });
  fs.writeFileSync(keyPath, pems.private);
  fs.writeFileSync(certPath, pems.cert);
  return { key: pems.private, cert: pems.cert };
}

// MongoDB Mongoose Connection setup
let isMongoConnected = false;

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000
}).then(() => {
  isMongoConnected = true;
  console.log('✅ Connected to MongoDB Atlas Database Cluster successfully.');
}).catch(err => {
  console.warn('⚠️ MongoDB connection attempt failed. Operating with memory storage fallback:', err.message);
});

// Mongoose Schema Definitions
const IncidentSchema = new mongoose.Schema({
  id: String,
  cameraId: String,
  cameraName: String,
  type: String,
  confidence: Number,
  bbox: [Number],
  timestamp: String,
  snapshotUrl: String,
  status: String
});

const IncidentModel = mongoose.model('Incident', IncidentSchema);

// In-Memory Fallback State
interface User {
  id: string;
  username: string;
  name: string;
  role: 'Admin' | 'Operator' | 'Viewer';
  email: string;
  avatar?: string;
}

interface Device {
  id: string;
  name: string;
  type: 'Android' | 'USB Camera' | 'IP Camera' | 'ESP32 Camera' | 'Laptop Camera';
  status: 'Online' | 'Offline';
  battery?: number;
  resolution: string;
  fps: number;
  ipAddress: string;
  bluetoothId: string;
  lastConnected: string;
}

interface Incident {
  id: string;
  cameraId: string;
  cameraName: string;
  type: 'Fire' | 'Smoke' | 'Explosion' | 'Spark';
  confidence: number;
  bbox: [number, number, number, number];
  timestamp: string;
  snapshotUrl: string;
  status: 'Unresolved' | 'Verified' | 'False Alarm';
}

interface SystemSettings {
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

const users: User[] = [
  { id: 'u-1', username: 'admin', name: 'System Admin', role: 'Admin', email: 'admin@firedetect.ai' },
  { id: 'u-2', username: 'operator', name: 'Duty Operator', role: 'Operator', email: 'operator@firedetect.ai' },
  { id: 'u-3', username: 'viewer', name: 'Monitor Viewer', role: 'Viewer', email: 'viewer@firedetect.ai' }
];

let devices: Device[] = [];

let incidents: Incident[] = [];

let systemSettings: SystemSettings = {
  confidenceThreshold: 0.80,
  fpsLimit: 10,
  resolution: '416x416',
  selectedModel: 'YOLOv8n CPU (ONNX Runtime)',
  alarmSound: true,
  autoEmailAlert: true,
  telegramWebhook: 'https://api.telegram.org/botMock/sendMessage',
  discordWebhook: 'https://discord.com/api/webhooks/mock',
  customWebhook: 'https://hooks.example.com/fire-alert'
};

const logsList: Array<{ id: string; timestamp: string; level: 'INFO' | 'WARN' | 'ERROR' | 'AI'; module: string; message: string }> = [
  { id: 'l-1', timestamp: new Date(Date.now() - 120000).toISOString(), level: 'INFO', module: 'System', message: 'NestJS AI Gateway engine started on port 5000.' },
  { id: 'l-2', timestamp: new Date(Date.now() - 90000).toISOString(), level: 'AI', module: 'Python AI Engine', message: 'YOLOv8n ONNX model loaded successfully into CPU Memory (6.2 MB).' },
  { id: 'l-3', timestamp: new Date(Date.now() - 60000).toISOString(), level: 'INFO', module: 'Bluetooth/QR', message: 'QR Pairing session token created for device Android-Cam-01.' }
];

function addLog(level: 'INFO' | 'WARN' | 'ERROR' | 'AI', module: string, message: string) {
  const log = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    level,
    module,
    message
  };
  logsList.unshift(log);
  if (logsList.length > 200) logsList.pop();
  io.emit('system:log', log);
}

// REST APIs
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);

  if (!user || password !== '123456' && password !== 'admin') {
    return res.status(401).json({ error: 'Invalid credentials. Try demo accounts: admin / 123456' });
  }

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
  addLog('INFO', 'Auth', `User '${user.username}' logged in successfully with role '${user.role}'.`);
  
  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      email: user.email
    }
  });
});

app.get('/api/auth/users', (req: Request, res: Response) => {
  res.json(users);
});

app.get('/api/devices', (req: Request, res: Response) => {
  res.json(devices);
});

import os from 'os';

function getLocalIpAddress(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '127.0.0.1';
}

app.post('/api/qr/pair-session', (req: Request, res: Response) => {
  const { deviceName, deviceType } = req.body;
  const sessionId = uuidv4();
  const bluetoothId = `BT-FIRE-${Math.floor(1000 + Math.random() * 9000)}`;
  const serverIp = getLocalIpAddress();
  const connectUrl = `https://${serverIp}:${HTTPS_PORT}/connect?session=${sessionId}&bt=${bluetoothId}`;
  const httpUrl = `http://${serverIp}:${PORT}/connect?session=${sessionId}&bt=${bluetoothId}`;
  
  const payload = {
    sessionId,
    bluetoothId,
    serverIp,
    port: PORT,
    httpsPort: HTTPS_PORT,
    deviceName: deviceName || 'Android Camera',
    deviceType: deviceType || 'Android',
    timestamp: new Date().toISOString(),
    connectUrl,
    httpUrl
  };

  addLog('INFO', 'QR Pairing', `New QR Pairing code generated for ${payload.deviceName} (Server IP: ${serverIp})`);
  // Return connectUrl directly so camera scanners treat it as a web link, not a phone number
  res.json({ qrCodeData: connectUrl, payload });
});

app.get('/connect', (req: Request, res: Response) => {
  res.send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>🔥 Mobile Camera Streamer | AI Fire Detection</title>
  <script src="/socket.io/socket.io.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: #080b11; color: #f1f5f9; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 16px; text-align: center; }
    .card { background: rgba(15, 23, 42, 0.9); backdrop-filter: blur(12px); border: 1px solid rgba(51, 65, 85, 0.8); border-radius: 24px; padding: 20px; width: 100%; max-width: 440px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
    .badge { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 9999px; font-size: 11px; font-weight: bold; font-family: monospace; text-transform: uppercase; margin-bottom: 14px; }
    .badge-connecting { background: rgba(120, 53, 15, 0.4); color: #fbbf24; border: 1px solid #d97706; }
    .badge-live { background: rgba(6, 78, 59, 0.5); color: #34d399; border: 1px solid #059669; }
    .badge-error { background: rgba(127, 29, 29, 0.5); color: #fca5a5; border: 1px solid #dc2626; }
    h2 { font-size: 19px; font-weight: 800; color: #fff; margin-bottom: 4px; display: flex; align-items: center; justify-content: center; gap: 8px; }
    p.sub { font-size: 12px; color: #94a3b8; margin-bottom: 16px; font-family: monospace; }
    .viewport { position: relative; width: 100%; aspect-ratio: 1/1; background: #000; border-radius: 18px; overflow: hidden; border: 1px solid #334155; margin-bottom: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    video { width: 100%; height: 100%; object-fit: cover; display: none; }
    img#previewImg { width: 100%; height: 100%; object-fit: cover; display: none; }
    .placeholder { color: #64748b; font-size: 13px; font-family: monospace; padding: 20px; }
    .btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 14px; border-radius: 14px; font-size: 14px; font-weight: bold; border: none; cursor: pointer; transition: all 0.2s; text-decoration: none; }
    .btn-https { background: linear-gradient(135deg, #0284c7, #2563eb); color: white; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.4); margin-bottom: 12px; }
    .btn-start { background: linear-gradient(135deg, #059669, #10b981); color: white; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3); }
    .btn-start:active { transform: scale(0.98); }
    .btn-photo { background: linear-gradient(135deg, #ea580c, #f97316); color: white; box-shadow: 0 4px 12px rgba(234, 88, 12, 0.3); margin-top: 10px; cursor: pointer; }
    .btn-stop { background: #dc2626; color: white; }
    .btn-flip { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; margin-top: 8px; font-size: 12px; padding: 10px; }
    .info-box { font-family: monospace; font-size: 11px; color: #64748b; margin-top: 16px; text-align: left; background: #020617; padding: 12px; border-radius: 12px; border: 1px solid #1e293b; line-height: 1.6; }
    .guide-box { background: rgba(30, 41, 59, 0.85); border: 1px solid rgba(245, 158, 11, 0.5); border-radius: 14px; padding: 12px; margin-top: 14px; text-align: left; font-size: 11px; color: #fcd34d; line-height: 1.5; }
    .copy-btn { background: #334155; color: #fff; border: none; padding: 5px 10px; border-radius: 6px; font-size: 10px; cursor: pointer; font-family: monospace; margin-top: 6px; }
  </style>
</head>
<body>
  <div class="card">
    <div id="statusBadge" class="badge badge-connecting">
      <span style="width: 8px; height: 8px; border-radius: 50%; background: #f59e0b; display: inline-block;"></span>
      <span id="statusText">CONNECTING TO GATEWAY...</span>
    </div>
    <h2>🔥 Mobile Camera Streamer</h2>
    <p class="sub">AI Fire Detection Realtime Streamer</p>

    <!-- HTTPS Switch Button -->
    <button id="btnHttpsSwitch" class="btn btn-https" onclick="switchToHttps()" style="display:none;">
      🔒 CHUYỂN SANG HTTPS (BẬT CAMERA LIVE 100%)
    </button>

    <div id="httpsGuideTip" class="guide-box" style="display:none; margin-bottom: 14px; border-color: #3b82f6; color: #93c5fd; background: rgba(15, 23, 42, 0.95);">
      💡 <b>Hướng dẫn kích hoạt HTTPS lần đầu:</b><br>
      Trình duyệt sẽ hiển thị <i>"Kết nối không phải là riêng tư"</i>.<br>
      👉 Bấm nút <b>Nâng cao (Advanced)</b> ➔ Chọn <b>Tiếp tục truy cập... (Proceed)</b> để mở khóa toàn bộ quyền Camera Live!
    </div>

    <!-- Inline HTTP Restricted Notice (Replaces Alert Popup) -->
    <div id="inlineNotice" class="guide-box" style="display:none; border-color: #ef4444; color: #fca5a5; background: rgba(127, 29, 29, 0.35); margin-bottom: 14px;">
      🚨 <b>WebRTC Video bị chặn trên kết nối HTTP!</b><br>
      Trình duyệt điện thoại yêu cầu giao thức bảo mật HTTPS để quay video trực tiếp.<br>
      <button class="btn btn-https" onclick="switchToHttps()" style="margin-top: 10px; padding: 10px; font-size: 12px; margin-bottom: 0;">🔒 Bật HTTPS để Phát Video Ngay</button>
    </div>

    <div class="viewport">
      <video id="webcam" playsinline muted></video>
      <img id="previewImg" alt="Snapshot Preview" />
      <canvas id="canvas" style="display:none;"></canvas>
      <div id="placeholder" class="placeholder">
        <div style="font-size: 36px; margin-bottom: 8px;">📷</div>
        <span>Chọn phương thức phát camera bên dưới</span>
      </div>
    </div>

    <!-- Option 1: Live Video Streaming via getUserMedia -->
    <button id="btnAction" class="btn btn-start" onclick="toggleCamera()">
      🎥 Phát Live Stream (WebRTC Video)
    </button>

    <button id="btnFlip" class="btn btn-flip" style="display:none;" onclick="flipCamera()">
      🔄 Đổi camera (Trước / Sau)
    </button>

    <!-- Option 2: HTML5 Camera Snapshot Capture (Works 100% on HTTP) -->
    <label for="cameraFileInput" class="btn btn-photo">
      📸 Chụp & Gửi Ảnh Camera (Hoạt động 100% HTTP)
    </label>
    <input type="file" id="cameraFileInput" accept="image/*" capture="environment" style="display:none;" onchange="handleFileCapture(event)">

    <!-- HTTP Security Notice & Chrome Flags Guide -->
    <div id="httpGuide" class="guide-box" style="display:none;">
      ⚠️ <b>Lưu ý kết nối HTTP trên Điện thoại:</b><br>
      Trình duyệt chặn Live Video khi dùng địa chỉ HTTP IP.
      <br>👉 Bạn có thể dùng nút <b>📸 Chụp & Gửi Ảnh</b> ở trên trực tiếp!
      <br>👉 Hoặc bật <b>🔒 HTTPS</b> ở nút trên cùng để phát Live Video.
    </div>

    <div class="info-box">
      <div>SESSION: <span id="sessId" style="color: #94a3b8;">-</span></div>
      <div>BLUETOOTH: <span id="btId" style="color: #94a3b8;">-</span></div>
      <div>PROTOCOL: <span id="protocolText" style="color: #38bdf8;">-</span></div>
      <div>FPS: <span id="fpsCount" style="color: #10b981;">0</span> | RES: 416x416</div>
    </div>
  </div>

  <script>
    const params = new URLSearchParams(window.location.search);
    const session = params.get('session') || 'mobile-cam-' + Math.floor(Math.random()*1000);
    const btId = params.get('bt') || 'BT-FIRE-MOBILE';
    const originStr = window.location.origin;

    document.getElementById('sessId').innerText = session;
    document.getElementById('btId').innerText = btId;
    document.getElementById('protocolText').innerText = window.location.protocol.toUpperCase();

    const socket = io();
    let isStreaming = false;
    let currentFacingMode = 'environment';
    let mediaStream = null;
    let frameInterval = null;

    const videoEl = document.getElementById('webcam');
    const previewImg = document.getElementById('previewImg');
    const canvasEl = document.getElementById('canvas');
    const ctx = canvasEl.getContext('2d');
    const badge = document.getElementById('statusBadge');
    const statusText = document.getElementById('statusText');
    const placeholder = document.getElementById('placeholder');
    const btnAction = document.getElementById('btnAction');
    const btnFlip = document.getElementById('btnFlip');
    const fpsCount = document.getElementById('fpsCount');
    const httpGuide = document.getElementById('httpGuide');
    const btnHttpsSwitch = document.getElementById('btnHttpsSwitch');
    const httpsGuideTip = document.getElementById('httpsGuideTip');
    const inlineNotice = document.getElementById('inlineNotice');

    if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      btnHttpsSwitch.style.display = 'flex';
      httpsGuideTip.style.display = 'block';
      httpGuide.style.display = 'block';
    }

    function switchToHttps() {
      const currentUrl = new URL(window.location.href);
      currentUrl.protocol = 'https:';
      currentUrl.port = '5001';
      window.location.href = currentUrl.toString();
    }

    socket.on('connect', () => {
      badge.className = 'badge badge-connecting';
      statusText.innerText = 'GATEWAY READY (' + window.location.protocol.toUpperCase() + ')';
      fetch('/api/devices/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Mobile Phone Camera (' + btId + ')',
          type: 'Android',
          ipAddress: window.location.hostname,
          bluetoothId: btId
        })
      }).catch(console.error);
    });

    socket.on('disconnect', () => {
      badge.className = 'badge badge-error';
      statusText.innerText = 'GATEWAY DISCONNECTED';
    });

    function copyOrigin() {
      navigator.clipboard.writeText(originStr).then(() => alert('Đã chép: ' + originStr));
    }

    async function startCamera() {
      inlineNotice.style.display = 'none';

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        badge.className = 'badge badge-error';
        statusText.innerText = 'HTTP RESTRICTED';
        inlineNotice.style.display = 'block';
        return;
      }

      try {
        if (mediaStream) {
          mediaStream.getTracks().forEach(t => t.stop());
        }
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: currentFacingMode, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false
        });
        videoEl.srcObject = mediaStream;
        await videoEl.play();

        videoEl.style.display = 'block';
        previewImg.style.display = 'none';
        placeholder.style.display = 'none';
        btnAction.className = 'btn btn-stop';
        btnAction.innerText = '⏹️ Dừng phát Live Stream';
        btnFlip.style.display = 'flex';
        isStreaming = true;

        badge.className = 'badge badge-live';
        statusText.innerText = '🔴 LIVE STREAMING TO AI ENGINE';

        let lastTime = Date.now();
        let framesSent = 0;

        frameInterval = setInterval(() => {
          if (!isStreaming || videoEl.readyState !== videoEl.HAVE_ENOUGH_DATA) return;
          canvasEl.width = 416;
          canvasEl.height = 416;
          ctx.drawImage(videoEl, 0, 0, 416, 416);

          const frameBase64 = canvasEl.toDataURL('image/jpeg', 0.50);
          socket.emit('camera:frame', {
            cameraId: 'cam-01',
            cameraName: 'Mobile Phone Camera (' + btId + ')',
            frameBase64: frameBase64,
            timestamp: Date.now()
          });

          framesSent++;
          const now = Date.now();
          if (now - lastTime >= 1000) {
            fpsCount.innerText = framesSent;
            framesSent = 0;
            lastTime = now;
          }
        }, 60);

      } catch (err) {
        console.error(err);
        badge.className = 'badge badge-error';
        statusText.innerText = 'LỖI CẤP QUYỀN CAMERA';
        inlineNotice.style.display = 'block';
      }
    }

    function handleFileCapture(event) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          canvasEl.width = 416;
          canvasEl.height = 416;
          ctx.drawImage(img, 0, 0, 416, 416);
          const frameBase64 = canvasEl.toDataURL('image/jpeg', 0.70);

          previewImg.src = frameBase64;
          previewImg.style.display = 'block';
          videoEl.style.display = 'none';
          placeholder.style.display = 'none';

          socket.emit('camera:frame', {
            cameraId: 'cam-01',
            cameraName: 'Mobile Phone Camera (' + btId + ')',
            frameBase64: frameBase64,
            timestamp: Date.now()
          });

          badge.className = 'badge badge-live';
          statusText.innerText = '📷 SENT SNAPSHOT FRAME TO AI';
          fpsCount.innerText = '1 (SNAP)';
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    function stopCamera() {
      if (frameInterval) clearInterval(frameInterval);
      if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop());
        mediaStream = null;
      }
      isStreaming = false;
      videoEl.style.display = 'none';
      previewImg.style.display = 'none';
      placeholder.style.display = 'block';
      btnAction.className = 'btn btn-start';
      btnAction.innerText = '🎥 Phát Live Stream (WebRTC Video)';
      btnFlip.style.display = 'none';
      badge.className = 'badge badge-connecting';
      statusText.innerText = 'STREAM STOPPED';
      fpsCount.innerText = '0';
    }

    function toggleCamera() {
      if (isStreaming) {
        stopCamera();
      } else {
        startCamera();
      }
    }

    function flipCamera() {
      currentFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';
      if (isStreaming) {
        startCamera();
      }
    }
  </script>
</body>
</html>`);
});

app.get('/api/cameras', (req: Request, res: Response) => {
  res.json(devices);
});

app.post('/api/devices/register', (req: Request, res: Response) => {
  const { name, type, ipAddress, bluetoothId } = req.body;
  const targetBtId = bluetoothId || 'BT-FIRE-MOBILE';

  // Deduplicate existing devices by bluetoothId or ipAddress
  const existingIndex = devices.findIndex(d => 
    (bluetoothId && d.bluetoothId === bluetoothId) || 
    (ipAddress && d.ipAddress === ipAddress)
  );

  if (existingIndex >= 0) {
    devices[existingIndex] = {
      ...devices[existingIndex],
      name: name || devices[existingIndex].name,
      status: 'Online',
      ipAddress: ipAddress || devices[existingIndex].ipAddress,
      bluetoothId: targetBtId,
      lastConnected: new Date().toISOString()
    };
    addLog('INFO', 'Device Manager', `Updated online device status: ${devices[existingIndex].name}`);
    io.emit('devices:update', devices);
    return res.json(devices[existingIndex]);
  }

  const newDevice: Device = {
    id: `cam-${Date.now().toString().slice(-4)}`,
    name: name || `Mobile Camera (${targetBtId})`,
    type: type || 'Android',
    status: 'Online',
    battery: 100,
    resolution: systemSettings.resolution,
    fps: systemSettings.fpsLimit,
    ipAddress: ipAddress || '192.168.0.100',
    bluetoothId: targetBtId,
    lastConnected: new Date().toISOString()
  };

  devices.push(newDevice);
  addLog('INFO', 'Device Manager', `Registered new real device: ${newDevice.name}`);
  io.emit('devices:update', devices);
  res.status(201).json(newDevice);
});

app.post('/api/devices/clear', (req: Request, res: Response) => {
  devices = [];
  addLog('WARN', 'Device Manager', 'Device registry cleared');
  io.emit('devices:update', devices);
  res.json({ success: true, message: 'Devices cleared' });
});

app.get('/api/history', async (req: Request, res: Response) => {
  if (isMongoConnected) {
    try {
      const dbIncidents = await IncidentModel.find().sort({ timestamp: -1 }).limit(50);
      if (dbIncidents.length > 0) {
        return res.json(dbIncidents);
      }
    } catch (e) {}
  }
  res.json(incidents);
});

app.post('/api/history/clear', async (req: Request, res: Response) => {
  incidents = [];
  if (isMongoConnected) {
    try { await IncidentModel.deleteMany({}); } catch (e) {}
  }
  addLog('WARN', 'History', 'Incident history logs were cleared.');
  res.json({ success: true, message: 'History cleared' });
});

app.get('/api/analytics', (req: Request, res: Response) => {
  const byType = {
    Fire: incidents.filter(i => i.type === 'Fire').length,
    Smoke: incidents.filter(i => i.type === 'Smoke').length,
    Explosion: incidents.filter(i => i.type === 'Explosion').length,
    Spark: incidents.filter(i => i.type === 'Spark').length,
  };

  const timeSeries = [
    { time: '00:00', fire: 0, smoke: 1 },
    { time: '04:00', fire: 0, smoke: 0 },
    { time: '08:00', fire: 1, smoke: 2 },
    { time: '12:00', fire: 2, smoke: 1 },
    { time: '16:00', fire: 1, smoke: 3 },
    { time: '20:00', fire: 0, smoke: 0 }
  ];

  res.json({ byType, timeSeries });
});

app.get('/api/logs', (req: Request, res: Response) => {
  res.json(logsList);
});

app.get('/api/settings', (req: Request, res: Response) => {
  res.json(systemSettings);
});

app.post('/api/settings', (req: Request, res: Response) => {
  systemSettings = { ...systemSettings, ...req.body };
  addLog('INFO', 'Settings', `Updated AI Settings: Confidence=${systemSettings.confidenceThreshold * 100}%`);
  io.emit('settings:update', systemSettings);
  res.json(systemSettings);
});

app.post('/api/alarm/test', async (req: Request, res: Response) => {
  const mockIncident: Incident = {
    id: `inc-test-${Date.now()}`,
    cameraId: 'cam-01',
    cameraName: 'Factory Floor 1 - Android',
    type: 'Fire',
    confidence: 0.96,
    bbox: [0.3, 0.35, 0.35, 0.4],
    timestamp: new Date().toISOString(),
    snapshotUrl: 'https://images.unsplash.com/photo-1542223616-9de9da5eb378?auto=format&fit=crop&w=600&q=80',
    status: 'Unresolved'
  };

  incidents.unshift(mockIncident);
  if (isMongoConnected) {
    try { await new IncidentModel(mockIncident).save(); } catch (e) {}
  }

  addLog('WARN', 'AI Alarm', `🔥 CRITICAL FIRE ALERT TEST TRIGGERED! Dispatched Siren & Webhooks.`);
  
  io.emit('ai:detection', {
    incident: mockIncident,
    alert: true,
    telemetry: {
      fps: 18,
      latencyMs: 14.2,
      cpuUsage: 28.5,
      ramUsage: 45.1,
      temp: 42.5
    }
  });

  res.json({ message: 'Test alarm dispatched', incident: mockIncident });
});

// Socket.io Events
io.on('connection', (socket: Socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);
  socket.emit('settings:update', systemSettings);
  socket.emit('devices:update', devices);

  socket.on('camera:frame', (data: { cameraId: string; frameBase64: string; timestamp: number }) => {
    io.emit('stream:frame', data);
  });

const lastFireAlertTimeMap: Record<string, number> = {};

  socket.on('ai:result', async (data: any) => {
    // ONLY trigger hazard alerts when detection class is strictly 'Fire'
    const fireDetect = data.detections?.find((d: any) => d.type === 'Fire' && d.confidence >= systemSettings.confidenceThreshold);

    const now = Date.now();
    const camId = data.cameraId || 'cam-01';
    const lastAlertTime = lastFireAlertTimeMap[camId] || 0;

    // Cooldown debouncing: Max 1 new Fire incident every 10 seconds per camera
    if (fireDetect && (now - lastAlertTime > 10000)) {
      lastFireAlertTimeMap[camId] = now;

      const incident: Incident = {
        id: `inc-${Date.now()}`,
        cameraId: camId,
        cameraName: data.cameraName || 'Mobile Camera',
        type: 'Fire',
        confidence: fireDetect.confidence,
        bbox: fireDetect.bbox,
        timestamp: new Date().toISOString(),
        snapshotUrl: data.frameBase64 || '',
        status: 'Unresolved'
      };

      incidents.unshift(incident);
      if (incidents.length > 50) incidents.pop();

      if (isMongoConnected) {
        try { await new IncidentModel(incident).save(); } catch (e) {}
      }

      addLog('WARN', 'AI Alarm', `🚨 FIRE HAZARD DETECTED! Camera: ${incident.cameraName}, Conf: ${(incident.confidence * 100).toFixed(1)}%`);

      io.emit('ai:detection', {
        incident,
        alert: true,
        telemetry: data.telemetry,
        frameBase64: data.frameBase64
      });
    } else {
      io.emit('ai:telemetry', {
        cameraId: data.cameraId,
        detections: data.detections,
        telemetry: data.telemetry,
        frameBase64: data.frameBase64
      });
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

getOrCreateTLSCert().then(({ key, cert }) => {
  const httpsServer = https.createServer({ key, cert }, app);
  io.attach(httpsServer);

  server.listen(PORT, () => {
    console.log(`🔥 AI Fire Detection HTTP Server running on http://localhost:${PORT}`);
    addLog('INFO', 'System', `HTTP Server initialized on port ${PORT}`);
  });

  httpsServer.listen(HTTPS_PORT, () => {
    console.log(`🔒 AI Fire Detection HTTPS Server running on https://localhost:${HTTPS_PORT}`);
    addLog('INFO', 'System', `HTTPS Secure Server initialized on port ${HTTPS_PORT}`);
  });
}).catch(err => {
  console.warn('⚠️ TLS Cert error fallback to HTTP only:', err.message);
  server.listen(PORT, () => {
    console.log(`🔥 AI Fire Detection HTTP Server running on http://localhost:${PORT}`);
    addLog('INFO', 'System', `HTTP Server initialized on port ${PORT}`);
  });
});
