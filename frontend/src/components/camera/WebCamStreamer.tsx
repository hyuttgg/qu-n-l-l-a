import React, { useEffect, useRef, useState } from 'react';
import { Camera, Video, VideoOff, RefreshCw, Smartphone, Flame } from 'lucide-react';
import { socket } from '../../services/api';

interface WebCamStreamerProps {
  onClose?: () => void;
}

export const WebCamStreamer: React.FC<WebCamStreamerProps> = ({ onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const startCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsStreaming(true);
      }
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError('⚠️ Trình duyệt đang khóa quyền Camera! Hãy bấm vào biểu tượng 🔒 hoặc 📹 trên thanh địa chỉ trình duyệt -> chọn "Cho phép" (Allow) Camera, sau đó bấm lại "Start Phone Camera". Hoặc quét mã QR ở mục "QR Pairing" bằng điện thoại.');
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setError('⚠️ Không tìm thấy webcam kết nối! Nếu bạn muốn dùng Camera Điện Thoại, hãy vào mục "QR Pairing" (Mod 4) quét mã QR bằng camera điện thoại.');
      } else {
        setError('⚠️ Không thể truy cập Camera. Vui lòng kiểm tra quyền Camera trong cài đặt trình duyệt hoặc quét mã QR ở mục "QR Pairing".');
      }
      setIsStreaming(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
  };

  // Frame Capture & Socket Dispatch Loop
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isStreaming) {
      interval = setInterval(() => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
          // Draw video frame to 416x416 canvas
          canvas.width = 416;
          canvas.height = 416;
          ctx.drawImage(video, 0, 0, 416, 416);

          // Convert canvas to JPEG Base64
          const frameBase64 = canvas.toDataURL('image/jpeg', 0.65);

          // Transmit frame over Socket.io to AI Fire Engine & Backend
          socket.emit('camera:frame', {
            cameraId: 'cam-phone-live',
            frameBase64,
            timestamp: Date.now()
          });
        }
      }, 100); // 10 FPS
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isStreaming]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const toggleCameraFacing = () => {
    stopCamera();
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Smartphone className="w-5 h-5 text-orange-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Live Phone / Web Camera Streamer
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          {isStreaming && (
            <button
              onClick={toggleCameraFacing}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1"
              title="Switch Front/Back Camera"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Flip Camera</span>
            </button>
          )}

          {!isStreaming ? (
            <button
              onClick={startCamera}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-950/50"
            >
              <Video className="w-4 h-4" />
              <span>Start Phone Camera</span>
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-red-950/50"
            >
              <VideoOff className="w-4 h-4" />
              <span>Stop Camera</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-xs">
          {error}
        </div>
      )}

      {/* Video Viewport Container */}
      <div className="relative aspect-video w-full rounded-2xl bg-black border border-slate-800 overflow-hidden flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-contain ${isStreaming ? 'block' : 'hidden'}`}
        />
        <canvas ref={canvasRef} className="hidden" />

        {!isStreaming && (
          <div className="text-center p-6">
            <Camera className="w-12 h-12 text-slate-600 mx-auto mb-2 animate-pulse" />
            <p className="text-xs text-slate-400 font-mono">
              Click "Start Phone Camera" to stream live video directly to AI Fire Detector
            </p>
          </div>
        )}

        {isStreaming && (
          <div className="absolute top-3 left-3 bg-emerald-950/80 backdrop-blur-md px-3 py-1 rounded-lg border border-emerald-700/80 text-[10px] font-mono text-emerald-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>LIVE STREAMING TO AI (10 FPS @ 416x416)</span>
          </div>
        )}
      </div>
    </div>
  );
};
