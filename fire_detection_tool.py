"""
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║    ███████╗██╗██████╗ ███████╗    ████████╗ ██████╗  ██████╗   ║
║    ██╔════╝██║██╔══██╗██╔════╝       ██╔══╝██╔═══██╗██╔═══██╗  ║
║    █████╗  ██║██████╔╝█████╗         ██║   ██║   ██║██║   ██║  ║
║    ██╔══╝  ██║██╔══██╗██╔══╝         ██║   ██║   ██║██║   ██║  ║
║    ██║     ██║██║  ██║███████╗       ██║   ╚██████╔╝╚██████╔╝  ║
║    ╚═╝     ╚═╝╚═╝  ╚═╝╚══════╝       ╚═╝    ╚═════╝  ╚═════╝   ║
║                                                                  ║
║   ██████╗ ███████╗████████╗███████╗ ██████╗████████╗██╗ ██████╗ ║
║   ██╔══██╗██╔════╝╚══██╔══╝██╔════╝██╔════╝╚══██╔══╝██║██╔═══██╗║
║   ██║  ██║█████╗     ██║   █████╗  ██║        ██║   ██║██║   ██║║
║   ██║  ██║██╔══╝     ██║   ██╔══╝  ██║        ██║   ██║██║   ██║║
║   ██████╔╝███████╗   ██║   ███████╗╚██████╗   ██║   ██║╚██████╔╝║
║   ╚═════╝ ╚══════╝   ╚═╝   ╚══════╝ ╚═════╝   ╚═╝   ╚═╝ ╚═════╝ ║
║                                                                  ║
║          [ FLAME RECOGNITION & ALERT SYSTEM v1.0 ]              ║
║                                                                  ║
║       ██╗  ██╗██╗  ██╗ █████╗ ███╗  ██╗██╗  ██╗                 ║
║       ██║ ██╔╝██║  ██║██╔══██╗████╗ ██║██║  ██║                 ║
║       █████╔╝ ███████║███████║██╔██╗██║███████║                 ║
║       ██╔═██╗ ██╔══██║██╔══██║██║╚████║██╔══██║                 ║
║       ██║  ██╗██║  ██║██║  ██║██║  ███║██║  ██║                 ║
║       ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚══╝╚═╝  ╚═╝                 ║
║                                                                  ║
║            >> Developer: KHANH  |  Year: 2007 <<                ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝

  ASCII FORMAT  |  He thong nhan dien ngon lua tich hop hoan chinh
  Camera Module + Flame Recognition + Voice Alert & Notification System
"""

# ════════════════════════════════════════════════════════════════════
#  IMPORTS
# ════════════════════════════════════════════════════════════════════
import cv2
import numpy as np
import time
import threading
import logging
import queue
import urllib.request
import os
import socket
import subprocess
from datetime import datetime
from pathlib import Path
from collections import deque
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import Flask, request, jsonify, send_from_directory, Response
from http.server import HTTPServer, BaseHTTPRequestHandler
import webbrowser

from gtts import gTTS
os.environ['PYGAME_HIDE_SUPPORT_PROMPT'] = "hide"
import pygame

try:
    import winsound
    HAS_WINSOUND = True
except ImportError:
    HAS_WINSOUND = False


# ════════════════════════════════════════════════════════════════════
#  ASCII BANNER (in ra terminal khi khởi động)
# ════════════════════════════════════════════════════════════════════
# ANSI color codes
BRIGHT_RED = "\033[1;91m"
DARK_RED = "\033[31m"
YELLOW = "\033[93m"
RESET = "\033[0m"

def print_banner():
    """In banner ASCII ra terminal."""
    os.system("cls" if os.name == "nt" else "clear")
    print(BRIGHT_RED + r"""
       )                          )        
    ( /(          (             ( /(   (    
    )\())    (    )\ )   (      )\())  )\   
   ((_)\    ))\  (()/(  ))\   ((_)\  ((_)  
    _((_)  /((_)  )(_))/((_)   _((_)  _    
   | || | (_))   | |_ (_))    |_  /  (_)   
   | __ | / -_)  |  _| / -_)    / /   _    
   |_||_| \___|   \__| \___|   /___| (_)   
    """ + RESET)

    print(BRIGHT_RED + r"""
                        ███████╗██╗██████╗ ███████╗
                        ██╔════╝██║██╔══██╗██╔════╝
                        █████╗  ██║██████╔╝█████╗  
                        ██╔══╝  ██║██╔══██╗██╔══╝  
                        ██║     ██║██║  ██║███████╗
                        ╚═╝     ╚═╝╚═╝  ╚═╝╚══════╝""" + 
          YELLOW + r"""
    ██████╗ ███████╗████████╗███████╗██████╗ ████████╗ ██████╗ ██████╗ 
    ██╔══██╗██╔════╝╚══██╔══╝██╔════╝██╔════╝╚══██╔══╝██╔═══██╗██╔══██╗
    ██║  ██║█████╗     ██║   █████╗  ██║        ██║   ██║   ██║██████╔╝
    ██║  ██║██╔══╝     ██║   ██╔══╝  ██║        ██║   ██║   ██║██╔══██╗
    ██████╔╝███████╗   ██║   ███████╗╚██████╗   ██║   ╚██████╔╝██║  ██║
    ╚═════╝ ╚══════╝   ╚═╝   ╚══════╝ ╚═════╝   ╚═╝    ╚═════╝ ╚═╝  ╚═╝
    """ + RESET)

    print(DARK_RED + "    ─" * 20 + RESET)
    print(YELLOW + "        Fire detection system developed by Khanh 2007" + RESET)
    print(DARK_RED + "    ─" * 20 + RESET)
    
    print("  [INFO] He thong dang khoi dong...")
    print("  [INFO] Nhan 'q' de thoat | 'm' de bat/tat mask")
    print("  " + "=" * 40)
    print()


# ════════════════════════════════════════════════════════════════════
#  MODULE 1 – CAMERA
#  (dua tren camera.py – hien thi anh thermal-like)
# ════════════════════════════════════════════════════════════════════
class CameraModule:
    """Quan ly viec mo va doc frame tu camera."""

    def __init__(self, index: int = 0, width: int = 640, height: int = 480):
        self.index  = index
        self.width  = width
        self.height = height
        self.cap    = None

    def open(self) -> bool:
        self.cap = cv2.VideoCapture(self.index)
        if not self.cap.isOpened():
            print(f"  [LOI] Khong mo duoc camera (index={self.index})")
            return False
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH,  self.width)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, self.height)
        print(f"  [OK ] Camera {self.index} da mo ({self.width}x{self.height})")
        return True

    def read(self):
        """Doc mot frame. Tra ve (True, frame) hoac (False, None)."""
        if self.cap is None:
            return False, None
        return self.cap.read()

    def get_thermal_preview(self, frame: np.ndarray) -> np.ndarray:
        """Chuyen frame thanh anh thermal-like (COLORMAP_INFERNO)."""
        gray    = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        thermal = cv2.applyColorMap(gray, cv2.COLORMAP_INFERNO)
        return thermal

    def release(self):
        if self.cap:
            self.cap.release()
            self.cap = None


# ════════════════════════════════════════════════════════════════════
#  MODULE 2 – FIRE NOTIFICATION SYSTEM
#  (dua tren he thong thong bao lua.py)
# ════════════════════════════════════════════════════════════════════
LOG_DIR  = Path(__file__).parent / "logs"
LOG_FILE = LOG_DIR / "fire_events.log"
LOG_DIR.mkdir(exist_ok=True)

logging.basicConfig(
    level    = logging.INFO,
    format   = "%(asctime)s [%(levelname)s] %(message)s",
    handlers = [
        logging.FileHandler(LOG_FILE, encoding="utf-8"),
        logging.StreamHandler(),
    ],
)
_logger = logging.getLogger("KhanhFireSystem")


def text_to_speech(text, lang='vi'):
    """Chuyển đổi văn bản thành giọng nói và phát trực tiếp (hỗ trợ Tiếng Việt)."""
    try:
        # 1. Tạo file âm thanh từ văn bản dùng Google Text-to-Speech
        tts = gTTS(text=text, lang=lang, slow=False)
        temp_file = "temp_alert_fire.mp3"
        tts.save(temp_file)
        
        # 2. Sử dụng pygame để phát âm thanh
        pygame.mixer.init()
        pygame.mixer.music.load(temp_file)
        pygame.mixer.music.play()
        
        # 3. Chờ cho đến khi âm thanh phát xong
        while pygame.mixer.music.get_busy():
            pygame.time.Clock().tick(10)
            
        # 4. Giải phóng file
        pygame.mixer.music.stop()
        pygame.mixer.music.unload()
        pygame.mixer.quit()
        time.sleep(0.1)
        
        # 5. Xóa file tạm
        if os.path.exists(temp_file):
            try:
                os.remove(temp_file)
            except Exception as e:
                pass
    except Exception as e:
        _logger.error(f"Lỗi khi phát giọng nói: {e}")


class FireNotificationSystem:
    """Phat canh bao am thanh va ghi log khi phat hien lua."""

    ALERT_COOLDOWN = 7.0   # Tăng cooldown để đọc hết câu cảnh báo
    EMAIL_COOLDOWN = 60.0  # Thoi gian tro (cooldown) giua cac email: 60 giay de tranh spam email

    def __init__(self, target_email="your_target_email@gmail.com"):
        self._last_alert    = 0.0
        self._last_email    = 0.0
        self._alert_thread  = None
        self._email_thread  = None
        self._active        = False
        self.target_email   = target_email
        self._email_enabled = True  # Controlled by /api/set_gmail toggle

    def _play_alert(self):
        # Phát bíp trước
        if HAS_WINSOUND:
            for _ in range(3):
                winsound.Beep(1000, 300)
                time.sleep(0.1)
        else:
            print("\a\a\a", end="", flush=True)
            
        # Đọc cảnh báo bằng giọng nói
        text_to_speech("Cảnh báo khẩn cấp, phát hiện có cháy. Yêu cầu kiểm tra ngay lập tức.")

    def _send_email_alert(self, confidence, location):
        """Gui email canh bao su dung tai khoan Gmail."""
        # Check the per-instance toggle set by the web UI
        if not getattr(self, '_email_enabled', True):
            _logger.info("Email alerts disabled by web UI toggle. Skipping.")
            return

        # De bao mat hon, ban nen dung Environment Variables
        gmail_user = os.getenv("GMAIL_USER", "your_email@gmail.com")
        gmail_app_password = os.getenv("GMAIL_APP_PASSWORD", "your_app_password")

        if gmail_user == "your_email@gmail.com" or gmail_app_password == "your_app_password":
            _logger.warning("Chua thiet lap GMAIL_USER/GMAIL_APP_PASSWORD. Bo qua viec gui email.")
            return

        msg = MIMEMultipart()
        msg['From'] = gmail_user
        msg['To'] = self.target_email
        msg['Subject'] = "[KHAN CAP] Phat hien lua tu camera quan sat!"

        body = f"""
HE THONG PHAT HIEN LUA KHANH 2007
-----------------------------------
CANH BAO KHAN CAP! Phat hien co chay.
Vi tri: {location}
Do tin cay: {confidence * 100:.0f}%
Thoi gian: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
        
Yeu cau kiem tra khu vuc ngay lap tuc!
        """
        msg.attach(MIMEText(body, 'plain', 'utf-8'))

        try:
            # Giao thiep voi may chu Gmail
            server = smtplib.SMTP('smtp.gmail.com', 587)
            server.starttls()
            server.login(gmail_user, gmail_app_password)
            text = msg.as_string()
            server.sendmail(gmail_user, self.target_email, text)
            server.quit()
            _logger.info(f"Da gui email canh bao toi {self.target_email}")
        except Exception as e:
            _logger.error(f"Loi khi gui email canh bao: {e}")

    def trigger(self, confidence: float = 1.0, location: str = "Camera"):
        now = time.time()
        
        # Phat hien lua va thong bao am thanh xuyen suot
        if now - self._last_alert >= self.ALERT_COOLDOWN:
            self._last_alert = now
            self._active     = True
            _logger.warning(
                "PHAT HIEN LUA! | Do tin cay: %.0f%% | Vi tri: %s",
                confidence * 100, location,
            )
            if self._alert_thread is None or not self._alert_thread.is_alive():
                self._alert_thread = threading.Thread(
                    target=self._play_alert, daemon=True
                )
                self._alert_thread.start()

        # Gui tin nhan Email canh bao (co the co timer doc lap de khong bi spam lien tuc)
        if now - self._last_email >= self.EMAIL_COOLDOWN:
            self._last_email = now
            if self._email_thread is None or not self._email_thread.is_alive():
                self._email_thread = threading.Thread(
                    target=self._send_email_alert, args=(confidence, location), daemon=True
                )
                self._email_thread.start()

    def clear(self):
        if self._active:
            _logger.info("AN TOAN – Ngon lua da tat.")
            self._active = False

    def is_active(self) -> bool:
        return self._active


# ════════════════════════════════════════════════════════════════════
#  MODULE 3 – FLAME RECOGNITION ENGINE
#  (dua tren he thong nhan dien ngon lua.py)
# ════════════════════════════════════════════════════════════════════

# ── Nguong mau lua (HSV) ─────────────────────────────────────────────────────
LOWER_FIRE_1 = np.array([0,   120, 150])
UPPER_FIRE_1 = np.array([15,  255, 255])
LOWER_FIRE_2 = np.array([160, 120, 150])
UPPER_FIRE_2 = np.array([180, 255, 255])
LOWER_FIRE_3 = np.array([16,  120, 150])
UPPER_FIRE_3 = np.array([35,  255, 255])

MIN_CONTOUR_AREA    = 500
FIRE_CONFIRM_FRAMES = 5
HISTORY_LEN         = 30

COLOR_FIRE    = (0,   80,  255)
COLOR_SAFE    = (80,  255, 80)
COLOR_TEXT    = (255, 255, 255)


class FlameRecognitionEngine:
    """Nhan dien ngon lua tu frame BGR."""

    def build_fire_mask(self, hsv: np.ndarray) -> np.ndarray:
        m1 = cv2.inRange(hsv, LOWER_FIRE_1, UPPER_FIRE_1)
        m2 = cv2.inRange(hsv, LOWER_FIRE_2, UPPER_FIRE_2)
        m3 = cv2.inRange(hsv, LOWER_FIRE_3, UPPER_FIRE_3)
        mask = cv2.bitwise_or(m1, cv2.bitwise_or(m2, m3))
        k    = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN,  k, iterations=1)
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k, iterations=2)
        return mask

    def analyze_contours(self, mask: np.ndarray, frame_area: int):
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL,
                                       cv2.CHAIN_APPROX_SIMPLE)
        detections = []
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if area < MIN_CONTOUR_AREA:
                continue
            x, y, w, h   = cv2.boundingRect(cnt)
            aspect_ratio  = h / (w + 1e-5)
            hull          = cv2.convexHull(cnt)
            hull_area     = cv2.contourArea(hull)
            solidity      = area / (hull_area + 1e-5)
            ratio_score   = min(aspect_ratio / 2.0, 1.0)
            area_score    = min(area / (frame_area * 0.3), 1.0)
            solid_score   = max(1.0 - abs(solidity - 0.6) / 0.6, 0.0)
            confidence    = (ratio_score * 0.4 + area_score * 0.3
                             + solid_score * 0.3)
            detections.append((cnt, (x, y, w, h), min(confidence, 1.0)))
        detections.sort(key=lambda d: cv2.contourArea(d[0]), reverse=True)
        return detections

    def process(self, frame: np.ndarray):
        """Phan tich frame, tra ve (mask, danh_sach_vung_lua)."""
        blurred = cv2.GaussianBlur(frame, (7, 7), 0)
        hsv     = cv2.cvtColor(blurred, cv2.COLOR_BGR2HSV)
        mask    = self.build_fire_mask(hsv)
        h, w    = frame.shape[:2]
        dets    = self.analyze_contours(mask, h * w)
        return mask, dets


# ════════════════════════════════════════════════════════════════════
#  HUD RENDERER
# ════════════════════════════════════════════════════════════════════

def draw_hud(frame: np.ndarray, fire_detected: bool, detections: list,
             fps: float, history: deque, thermal_mode: bool) -> np.ndarray:
    h, w = frame.shape[:2]

    # ── Thanh trang thai ──────────────────────────────────────────────────
    bar_color = COLOR_FIRE if fire_detected else COLOR_SAFE
    cv2.rectangle(frame, (0, 0), (w, 56), bar_color, -1)
    cv2.rectangle(frame, (0, 0), (w, 56), (255, 255, 255), 1)

    status = "!! PHAT HIEN LUA !!" if fire_detected else ">> AN TOAN <<"
    cv2.putText(frame, status, (12, 38),
                cv2.FONT_HERSHEY_SIMPLEX, 1.1, COLOR_TEXT, 2, cv2.LINE_AA)

    mode_label = "[THERMAL]" if thermal_mode else "[NORMAL]"
    cv2.putText(frame, mode_label, (w - 155, 25),
                cv2.FONT_HERSHEY_SIMPLEX, 0.55, COLOR_TEXT, 1, cv2.LINE_AA)
    cv2.putText(frame, f"FPS:{fps:.1f}", (w - 130, 48),
                cv2.FONT_HERSHEY_SIMPLEX, 0.65, COLOR_TEXT, 2, cv2.LINE_AA)

    # ── Watermark developer ────────────────────────────────────────────────
    wm = "KHANH 2007 | ASCII FORMAT"
    cv2.putText(frame, wm, (10, h - 10),
                cv2.FONT_HERSHEY_SIMPLEX, 0.45, (180, 180, 180), 1, cv2.LINE_AA)

    # ── Ve contour & bbox ─────────────────────────────────────────────────
    for cnt, (x, y, bw, bh), conf in detections:
        cv2.drawContours(frame, [cnt], -1, COLOR_FIRE, 2)
        cv2.rectangle(frame, (x, y), (x + bw, y + bh), COLOR_FIRE, 2)
        label = f"LUA {conf*100:.0f}%"
        (lw, lh), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.55, 1)
        ly = max(y - 8, lh + 62)
        cv2.rectangle(frame, (x, ly - lh - 4), (x + lw + 4, ly + 2), COLOR_FIRE, -1)
        cv2.putText(frame, label, (x + 2, ly - 2),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, COLOR_TEXT, 1, cv2.LINE_AA)

    # ── Do thi lich su (goc duoi phai) ────────────────────────────────────
    gw, gh = 170, 55
    gx, gy = w - gw - 10, h - gh - 30
    cv2.rectangle(frame, (gx, gy), (gx + gw, gy + gh), (20, 20, 20), -1)
    cv2.rectangle(frame, (gx, gy), (gx + gw, gy + gh), (100, 100, 100), 1)
    cv2.putText(frame, "Lich su phat hien", (gx + 4, gy + 14),
                cv2.FONT_HERSHEY_SIMPLEX, 0.36, (160, 160, 160), 1)
    hist = list(history)
    if hist:
        bu = gw / len(hist)
        for i, val in enumerate(hist):
            bx  = int(gx + i * bu)
            bh2 = int((gh - 18) * val)
            c   = COLOR_FIRE if val > 0.5 else COLOR_SAFE
            cv2.rectangle(frame,
                          (bx, gy + gh - bh2),
                          (int(bx + bu - 1), gy + gh), c, -1)

    # ── So vung lua ───────────────────────────────────────────────────────
    cv2.putText(frame, f"Vung lua: {len(detections)}", (10, h - 38),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, COLOR_TEXT, 1, cv2.LINE_AA)

    return frame


# ════════════════════════════════════════════════════════════════════
#  MODULE 4 – WEB SERVER (FLASK)
# ════════════════════════════════════════════════════════════════════

app = Flask(__name__, static_folder='.', static_url_path='')

VALID_KEY = ""
KEY_VERIFIED = False
CAMERA_LINKED = False
LATEST_FRAME = None
FIRE_DETECTED = False
CAMERA_SHUTDOWN = False

# Gmail notification globals (updated live from the web UI via /api/set_gmail)
NOTIFIER_GMAIL     = ""    # Target recipient address
GMAIL_ENABLED      = True  # Toggle flag
_notifier_instance = None  # Reference to the running FireNotificationSystem

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/api/register_key', methods=['POST'])
def register_key():
    global VALID_KEY
    data = request.json
    key = data.get('key', '')
    if key:
        VALID_KEY = key
        return jsonify({"status": "success", "message": "Key registered on server."})
    return jsonify({"status": "error", "message": "No key provided."}), 400

@app.route('/api/link', methods=['POST'])
def link_camera():
    data = request.json
    key = data.get('key', '')
    if key and key == VALID_KEY:
        if KEY_VERIFIED:
            return jsonify({
                "status": "success",
                "message": "Camera linked! Tool is verified and running.",
                "camera_linked": True
            })
        else:
            return jsonify({
                "status": "success",
                "message": "Key accepted. Waiting for tool verification...",
                "camera_linked": False
            })
    return jsonify({"status": "error", "message": "Invalid key."}), 400

@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "key_registered": VALID_KEY != "",
        "key_verified": KEY_VERIFIED,
        "camera_linked": CAMERA_LINKED,
        "active_key": VALID_KEY[:8] + "..." if VALID_KEY else ""
    })

@app.route('/api/fire_status', methods=['GET'])
def get_fire_status():
    return jsonify({
        "fire_detected": FIRE_DETECTED
    })

@app.route('/api/set_gmail', methods=['POST'])
def set_gmail():
    """Receive the target Gmail address and enabled flag from the web UI."""
    global NOTIFIER_GMAIL, GMAIL_ENABLED
    data    = request.json or {}
    email   = data.get('email', '').strip()
    enabled = bool(data.get('enabled', True))

    if not email:
        return jsonify({"status": "error", "message": "No email provided."}), 400

    NOTIFIER_GMAIL = email
    GMAIL_ENABLED  = enabled

    # Live-patch the running notifier if it exists
    if _notifier_instance:
        _notifier_instance.target_email = email
        _notifier_instance._email_enabled = enabled
        _logger.info(f"Gmail target updated via web UI → {email} (enabled={enabled})")

    return jsonify({"status": "success", "message": f"Gmail set to {email}"})

@app.route('/api/reset', methods=['POST'])
def reset_system():
    """Website triggers this to reset the key and shut down the camera."""
    global VALID_KEY, KEY_VERIFIED, CAMERA_LINKED, LATEST_FRAME, FIRE_DETECTED, CAMERA_SHUTDOWN
    CAMERA_SHUTDOWN = True
    VALID_KEY = ""
    KEY_VERIFIED = False
    CAMERA_LINKED = False
    LATEST_FRAME = None
    FIRE_DETECTED = False
    print(YELLOW + "\n  [RESET] He thong da duoc reset tu website." + RESET)
    return jsonify({"status": "success", "message": "System reset. Camera shutting down."})

@app.route('/video_feed')
def video_feed():
    def gen():
        while True:
            if LATEST_FRAME is not None:
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + LATEST_FRAME + b'\r\n')
            time.sleep(0.05)
    return Response(gen(), mimetype='multipart/x-mixed-replace; boundary=frame')

def start_flask_server():
    log = logging.getLogger('werkzeug')
    log.setLevel(logging.ERROR)
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)


# ════════════════════════════════════════════════════════════════════
#  MODULE 5 – iPHONE WiFi BRIDGE
#  (QR code + Mobile server + Firewall)
# ════════════════════════════════════════════════════════════════════

MOBILE_PORT = 8080
QR_IMAGE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fireguard_qr.png")

def get_local_ip():
    """Get the local WiFi IP address of this computer."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def add_firewall_rules():
    """Add Windows Firewall inbound rules for ports 5000 and 8080."""
    rules = [
        ("FireGuard Camera (5000)", 5000),
        ("FireGuard Mobile (8080)", MOBILE_PORT),
    ]
    added = []
    for name, port in rules:
        try:
            check = subprocess.run(
                ["netsh", "advfirewall", "firewall", "show", "rule", f"name={name}"],
                capture_output=True, text=True
            )
            if "No rules match" in check.stdout or check.returncode != 0:
                result = subprocess.run(
                    ["netsh", "advfirewall", "firewall", "add", "rule",
                     f"name={name}", "dir=in", "action=allow", "protocol=TCP",
                     f"localport={port}", "profile=private,public"],
                    capture_output=True, text=True
                )
                if result.returncode == 0:
                    added.append(port)
        except Exception:
            pass
    return added


def generate_qr_image(url):
    """Generate a high-contrast QR code PNG image. Returns True on success."""
    try:
        import qrcode
        from PIL import Image, ImageDraw, ImageFont

        qr = qrcode.QRCode(
            version=2,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=12,
            border=4,
        )
        qr.add_data(url)
        qr.make(fit=True)

        qr_img = qr.make_image(fill_color="black", back_color="white").convert("RGB")
        qr_w, qr_h = qr_img.size

        padding = 60
        canvas_w = qr_w + padding * 2
        canvas_h = qr_h + padding + 120

        canvas = Image.new("RGB", (canvas_w, canvas_h), "white")
        canvas.paste(qr_img, (padding, padding))

        draw = ImageDraw.Draw(canvas)
        try:
            font_title = ImageFont.truetype("arial.ttf", 22)
            font_url = ImageFont.truetype("arial.ttf", 16)
        except (OSError, IOError):
            font_title = ImageFont.load_default()
            font_url = ImageFont.load_default()

        title = "FireGuard - Scan to Connect"
        title_bbox = draw.textbbox((0, 0), title, font=font_title)
        title_w = title_bbox[2] - title_bbox[0]
        draw.text(((canvas_w - title_w) // 2, padding + qr_h + 15), title, fill="black", font=font_title)

        url_bbox = draw.textbbox((0, 0), url, font=font_url)
        url_w = url_bbox[2] - url_bbox[0]
        draw.text(((canvas_w - url_w) // 2, padding + qr_h + 50), url, fill="#3b82f6", font=font_url)

        canvas.save(QR_IMAGE_PATH)
        return True
    except Exception:
        return False


def get_mobile_html(local_ip):
    """Generate a mobile-optimized HTML page for iPhone."""
    return f"""<!DOCTYPE h
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <title>FireGuard Mobile</title>
    <style>
        *{{margin:0;padding:0;box-sizing:border-box}}
        body{{font-family:-apple-system,BlinkMacSystemFont,'SF Pro',sans-serif;background:#0a0a0a;color:#fff;min-height:100vh;overflow-x:hidden}}
        .header{{position:sticky;top:0;z-index:100;background:rgba(10,10,10,0.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);padding:12px 16px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.08)}}
        .header h1{{font-size:1.1rem;font-weight:700;display:flex;align-items:center;gap:8px}}
        .pill{{display:flex;align-items:center;gap:6px;padding:6px 14px;border-radius:50px;font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.8px;transition:all .3s ease}}
        .pill.safe{{background:rgba(52,211,153,0.15);color:#34d399;border:1px solid rgba(52,211,153,0.3)}}
        .pill.danger{{background:rgba(239,68,68,0.2);color:#fca5a5;border:1px solid rgba(239,68,68,0.5);animation:pulse 1s infinite alternate}}
        @keyframes pulse{{0%{{box-shadow:0 0 5px rgba(239,68,68,0.3)}}100%{{box-shadow:0 0 20px rgba(239,68,68,0.6)}}}}
        .dot{{width:8px;height:8px;border-radius:50%;background:currentColor}}
        .vid{{width:100%;background:#000;position:relative}}
        .vid img{{width:100%;display:block}}
        .fire-ol{{display:none;position:absolute;inset:0;border:3px solid #ef4444;pointer-events:none;animation:fb .5s infinite alternate}}
        .fire-ol.active{{display:block}}
        @keyframes fb{{0%{{box-shadow:inset 0 0 20px rgba(239,68,68,0.3)}}100%{{box-shadow:inset 0 0 50px rgba(239,68,68,0.6)}}}}
        .cards{{padding:16px;display:flex;flex-direction:column;gap:12px}}
        .card{{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:16px}}
        .card h3{{font-size:.75rem;text-transform:uppercase;letter-spacing:1px;color:#64748b;margin-bottom:8px}}
        .card .val{{font-size:1.4rem;font-weight:800}}
        .row{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
        .log{{max-height:200px;overflow-y:auto}}
        .log-item{{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:.85rem}}
        .log-item:last-child{{border:none}}
        .log-time{{font-size:.7rem;color:#64748b;font-family:monospace}}
        .dash-link{{display:block;margin:0 16px 16px;padding:14px;background:linear-gradient(135deg,#3b82f6,#8b5cf6);color:#fff;border:none;border-radius:14px;font-size:1rem;font-weight:700;text-align:center;text-decoration:none}}
        .foot{{text-align:center;padding:20px;font-size:.7rem;color:#475569}}
    </style>
</head>
<body>
    <div class="header"><h1>🔥 FireGuard</h1><div id="sp" class="pill safe"><span class="dot"></span><span id="st">SAFE</span></div></div>
    <div class="vid"><img id="vf" src="http://{local_ip}:5000/video_feed" alt="Live Camera"><div id="fo" class="fire-ol"></div></div>
    <div class="cards">
        <div class="row">
            <div class="card"><h3>Connection</h3><div class="val" style="color:#34d399">● Live</div></div>
            <div class="card"><h3>Alerts</h3><div id="ac" class="val">0</div></div>
        </div>
        <div class="card"><h3>Alert Log</h3><div id="al" class="log"><div class="log-item"><span>📡</span><span>Connected to FireGuard</span><span class="log-time" id="ct"></span></div></div></div>
    </div>
    <a class="dash-link" href="http://{local_ip}:5000" target="_blank">Open Full Dashboard →</a>
    <div class="foot">🔥 FireGuard v1.0 — Khanh 2007</div>
    <script>
        document.getElementById('ct').textContent=new Date().toLocaleTimeString();
        let ac=0,wf=false;
        function addL(i,t){{const l=document.getElementById('al');const e=document.createElement('div');e.className='log-item';e.innerHTML='<span>'+i+'</span><span>'+t+'</span><span class="log-time">'+new Date().toLocaleTimeString()+'</span>';l.insertBefore(e,l.firstChild);while(l.children.length>20)l.removeChild(l.lastChild)}}
        setInterval(async()=>{{try{{const r=await fetch('http://{local_ip}:5000/api/fire_status');const d=await r.json();const p=document.getElementById('sp'),t=document.getElementById('st'),o=document.getElementById('fo');
        if(d.fire_detected){{p.className='pill danger';t.textContent='FIRE!';o.classList.add('active');if(!wf){{wf=true;ac++;document.getElementById('ac').textContent=ac;document.getElementById('ac').style.color='#ef4444';addL('🔥','FIRE DETECTED!');if('vibrate' in navigator)navigator.vibrate([200,100,200,100,300])}}}}
        else{{p.className='pill safe';t.textContent='SAFE';o.classList.remove('active');if(wf){{wf=false;addL('✅','Fire cleared')}}}}}}
        catch(e){{}}}},800);
    </script>
</body>
</html>"""


class MobileHandler(BaseHTTPRequestHandler):
    """Serves the mobile-optimized camera page."""
    local_ip = "127.0.0.1"

    def do_GET(self):
        html = get_mobile_html(self.local_ip)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(html.encode("utf-8"))

    def log_message(self, format, *args):
        pass  # Suppress HTTP logs


def start_mobile_server(local_ip):
    """Start the mobile viewer HTTP server on port 8080."""
    MobileHandler.local_ip = local_ip
    try:
        server = HTTPServer(("0.0.0.0", MOBILE_PORT), MobileHandler)
        server.serve_forever()
    except Exception:
        pass


def start_iphone_bridge():
    """Initialize the iPhone WiFi bridge: firewall + QR code + mobile server."""
    local_ip = get_local_ip()
    mobile_url = f"http://{local_ip}:{MOBILE_PORT}"

    # Firewall
    fw = add_firewall_rules()
    if fw:
        print(f"  {YELLOW}[FIREWALL]{RESET} Rules added for ports: {', '.join(str(p) for p in fw)}")
    else:
        print(f"  {YELLOW}[FIREWALL]{RESET} Rules already configured.")

    # Mobile server
    mobile_thread = threading.Thread(target=start_mobile_server, args=(local_ip,), daemon=True)
    mobile_thread.start()
    print(f"  {YELLOW}[iPHONE]{RESET}  Mobile viewer: {BRIGHT_RED}http://{local_ip}:{MOBILE_PORT}{RESET}")
    print(f"  {YELLOW}[iPHONE]{RESET}  Dashboard:     {BRIGHT_RED}http://{local_ip}:5000{RESET}")

    # QR Code
    qr_ok = generate_qr_image(mobile_url)
    if qr_ok:
        print(f"  {YELLOW}[iPHONE]{RESET}  QR code saved → opening image...")
        try:
            os.startfile(QR_IMAGE_PATH)
        except Exception:
            pass
        print(f"  {YELLOW}[iPHONE]{RESET}  Point your iPhone camera at the QR code!")
    else:
        print(f"  {YELLOW}[iPHONE]{RESET}  QR failed. Open Safari: {mobile_url}")

    print()
# ════════════════════════════════════════════════════════════════════
#  MAIN: TICH HOP TAT CA MODULE
# ════════════════════════════════════════════════════════════════════

def run(camera_index: int = 0):
    global KEY_VERIFIED, LATEST_FRAME, FIRE_DETECTED
    print_banner()

    print(YELLOW + "  [SYSTEM LOCK] Vui long nhap Product Key de mo khoa he thong." + RESET)
    print(YELLOW + "  [INFO] Lay key tu website: http://127.0.0.1:5000" + RESET)
    print()
    
    # Khởi động Web Server ngầm
    flask_thread = threading.Thread(target=start_flask_server, daemon=True)
    flask_thread.start()
    threading.Timer(1.5, lambda: webbrowser.open('http://127.0.0.1:5000')).start()

    while True:
        key_input = input("  >> Key: ").strip()
        if not key_input:
            continue

        if key_input == "ADMIN-1234":
             print("  [OK] Master Key duoc chap nhan. He thong da mo khoa.\n")
             KEY_VERIFIED = True
             break

        if VALID_KEY and key_input == VALID_KEY:
             KEY_VERIFIED = True
             print(BRIGHT_RED + "\n  ╔══════════════════════════════════════════════╗" + RESET)
             print(BRIGHT_RED + "  ║  KEY VERIFIED – CAMERA LINKED TO WEBSITE!   ║" + RESET)
             print(BRIGHT_RED + "  ╚══════════════════════════════════════════════╝\n" + RESET)
             break
        else:
             print(DARK_RED + "  [LOI] Key khong hop le! Hay thu lai." + RESET)

    global _notifier_instance
    camera   = CameraModule(camera_index)
    engine   = FlameRecognitionEngine()
    # Use the Gmail address set via web UI if available, else fall back to default
    initial_email = NOTIFIER_GMAIL or "your_target_email@gmail.com"
    notifier = FireNotificationSystem(target_email=initial_email)
    notifier._email_enabled = GMAIL_ENABLED
    _notifier_instance = notifier  # Expose to /api/set_gmail route

    if not camera.open():
        return

    # ── Start iPhone WiFi Bridge (auto-link iPhone camera) ────────
    print()
    print(YELLOW + "  ╔══════════════════════════════════════════════╗" + RESET)
    print(YELLOW + "  ║  📡 iPHONE WiFi BRIDGE – Auto-Starting...   ║" + RESET)
    print(YELLOW + "  ╚══════════════════════════════════════════════╝" + RESET)
    print()
    start_iphone_bridge()


    show_mask     = False
    thermal_mode  = False
    fire_counter  = 0
    fire_detected = False
    fps_counter   = 0
    fps_start     = time.time()
    fps           = 0.0
    history       = deque([0.0] * HISTORY_LEN, maxlen=HISTORY_LEN)

    print("  [RUN] Vong lap chinh bat dau...\n")

    while True:
        # Kiem tra co lenh shutdown tu website khong
        if CAMERA_SHUTDOWN:
            print(YELLOW + "\n  [SHUTDOWN] Camera da bi tat tu website." + RESET)
            break

        ret, frame = camera.read()
        if not ret:
            print("  [LOI] Khong doc duoc frame.")
            break

        # Chon frame hien thi: thermal hoac binh thuong
        display_frame = (camera.get_thermal_preview(frame)
                         if thermal_mode else frame.copy())

        # Phan tich ngon lua (luon dung frame goc BGR)
        mask, detections = engine.process(frame)

        # Logic xac nhan (chong bao dong gia)
        if detections:
            fire_counter = min(fire_counter + 1, FIRE_CONFIRM_FRAMES + 5)
        else:
            fire_counter = max(fire_counter - 1, 0)

        prev_state    = fire_detected
        fire_detected = fire_counter >= FIRE_CONFIRM_FRAMES
        FIRE_DETECTED = fire_detected

        # Thong bao
        if fire_detected and detections:
            avg_conf = sum(c for _, _, c in detections) / len(detections)
            notifier.trigger(confidence=avg_conf, location=f"Camera {camera_index}")
        elif prev_state and not fire_detected:
            notifier.clear()

        # Cap nhat lich su
        hist_val = min(len(detections) / 3.0, 1.0) if detections else 0.0
        history.append(hist_val)

        # FPS
        fps_counter += 1
        elapsed = time.time() - fps_start
        if elapsed >= 1.0:
            fps = fps_counter / elapsed
            fps_counter = 0
            fps_start = time.time()

        # Ve HUD
        output = draw_hud(display_frame, fire_detected, detections,
                          fps, history, thermal_mode)
        cv2.imshow("KHANH 2007 | Fire Detection Tool", output)

        # ── SEND FRAME TO WEB ─────────────────────────────────────────────────
        _, buffer = cv2.imencode('.jpg', output, [cv2.IMWRITE_JPEG_QUALITY, 80])
        LATEST_FRAME = buffer.tobytes()
        # ──────────────────────────────────────────────────────────────────────

        if show_mask:
            cv2.imshow("Fire Mask (DEBUG)", cv2.cvtColor(mask, cv2.COLOR_GRAY2BGR))

        # Phim dieu khien
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            print("\n  [INFO] Thoat chuong trinh.")
            break
        elif key == ord('m'):
            show_mask = not show_mask
            if not show_mask:
                cv2.destroyWindow("Fire Mask (DEBUG)")
        elif key == ord('t'):
            thermal_mode = not thermal_mode
            mode_str = "THERMAL" if thermal_mode else "BINH THUONG"
            print(f"  [INFO] Che do hien thi: {mode_str}")

    camera.release()
    cv2.destroyAllWindows()
    print(f"  [LOG] Su kien da duoc luu tai: {LOG_FILE}")


# ════════════════════════════════════════════════════════════════════
#  ENTRY POINT
# ════════════════════════════════════════════════════════════════════
if __name__ == "__main__":
    run(camera_index=0)
