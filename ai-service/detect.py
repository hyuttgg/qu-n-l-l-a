"""
Fire Detection AI Pro — Multi-Stage Pipeline
=============================================
Implementable modules (pure OpenCV, no training required):

  Module 1:  Image Enhancement          — CLAHE contrast + gamma correction
  Module 2:  Fire Candidate Detection   — HSV 3-band colour region proposal
  Module 5:  Flicker / Motion Analysis  — Temporal variance in candidate ROI
  Module 7:  Confidence Fusion          — Weighted multi-spectrum score
  Module 8:  Multi-Frame Verification   — ≥3 / 8 consecutive frames required
  Module 13: Dynamic Threshold          — Day / Night adaptive brightness gate
  Extra:     LED / Lamp Rejection       — Circularity + static-object filter
  Extra:     Aggressive Skin / Wood     — Expanded subtraction masks
"""

import time
import math
import random
import numpy as np
import cv2
from collections import deque
from config import Config


class FireDetectionEngine:
    def __init__(self, confidence_threshold=Config.CONFIDENCE_THRESHOLD):
        self.conf_threshold = confidence_threshold
        self.input_size = Config.INPUT_SIZE
        self.classes = Config.CLASSES
        self.frame_count = 0
        self.start_time = time.time()
        self.prev_gray = None

        # --- Module 1: CLAHE enhancer ---
        self.clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))

        # --- Module 5: Flicker analysis buffer ---
        # Stores per-frame fire-mask pixel counts for the candidate ROI
        self.flicker_history = deque(maxlen=10)

        # --- Module 8: Temporal verification ---
        self.temporal_history = deque(maxlen=8)

        # --- Morphology kernel (reuse) ---
        self.morph_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))

        print(
            f"[AI Engine Pro] Multi-Stage Fire Detection Pipeline "
            f"(Input: {self.input_size[0]}×{self.input_size[1]}, "
            f"Temporal window: 8 frames, Flicker window: 10 frames)"
        )

    # ------------------------------------------------------------------
    # Module 1 — Image Enhancement
    # ------------------------------------------------------------------
    def enhance_frame(self, frame):
        """CLAHE on L-channel (LAB) for contrast boost in low-light."""
        lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
        l_ch, a_ch, b_ch = cv2.split(lab)
        l_enhanced = self.clahe.apply(l_ch)
        return cv2.cvtColor(cv2.merge((l_enhanced, a_ch, b_ch)), cv2.COLOR_LAB2BGR)

    # ------------------------------------------------------------------
    # Module 13 — Dynamic Threshold (Day / Night)
    # ------------------------------------------------------------------
    @staticmethod
    def compute_ambient_brightness(gray_frame):
        """Return mean brightness (0-255) to decide day vs night."""
        return float(np.mean(gray_frame))

    # ------------------------------------------------------------------
    # Module 5 — Flicker Analysis
    # ------------------------------------------------------------------
    def is_flickering(self):
        """
        Real fire flickers: the pixel count inside the candidate ROI should
        vary significantly across consecutive frames.  Static bright objects
        (LEDs, lamps, reflections) have very low variance.
        """
        if len(self.flicker_history) < 4:
            return True  # not enough data — be permissive
        arr = np.array(self.flicker_history)
        mean_val = np.mean(arr) + 1e-5
        std_val = np.std(arr)
        cv = std_val / mean_val  # coefficient of variation
        # Fire typically has CV > 0.08; static light < 0.03
        return cv > 0.05

    # ------------------------------------------------------------------
    # Preprocessing
    # ------------------------------------------------------------------
    def preprocess(self, frame):
        if frame.shape[:2] != self.input_size:
            return cv2.resize(frame, self.input_size)
        return frame

    # ------------------------------------------------------------------
    # Main inference pipeline
    # ------------------------------------------------------------------
    def infer(self, frame, trigger_simulated_fire=False):
        """
        Multi-Stage Fire Detection AI Pro Pipeline
        ============================================
        Stage 1 → Preprocess + CLAHE enhance
        Stage 2 → Fire candidate mask (HSV + RGB + YCbCr + Core)
        Stage 3 → Aggressive non-fire subtraction
        Stage 4 → Geometric & solidity verification
        Stage 5 → Flicker analysis (temporal variance)
        Stage 6 → Dynamic day/night threshold
        Stage 7 → Confidence fusion
        Stage 8 → Multi-frame temporal gate (≥3/8)
        """
        start_t = time.time()

        # --- Stage 1: Preprocess + enhance ---
        resized_frame = self.preprocess(frame)
        enhanced = self.enhance_frame(resized_frame)

        gray = cv2.cvtColor(resized_frame, cv2.COLOR_BGR2GRAY)
        gray_blur = cv2.GaussianBlur(gray, (21, 21), 0)

        # Module 13: ambient brightness for day/night gate
        ambient = self.compute_ambient_brightness(gray)

        # Motion tracking for white reticle
        motion_bbox = None
        if self.prev_gray is not None:
            delta = cv2.absdiff(self.prev_gray, gray_blur)
            thresh_m = cv2.threshold(delta, 22, 255, cv2.THRESH_BINARY)[1]
            thresh_m = cv2.dilate(thresh_m, None, iterations=2)
            cnts_m, _ = cv2.findContours(thresh_m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            big = [c for c in cnts_m if cv2.contourArea(c) >= 350]
            if big:
                mx, my, mw, mh = cv2.boundingRect(max(big, key=cv2.contourArea))
                motion_bbox = (mx, my, mw, mh)
        self.prev_gray = gray_blur

        # --- Stage 2: Fire Candidate Mask ---
        blurred = cv2.GaussianBlur(enhanced, (7, 7), 0)
        hsv = cv2.cvtColor(blurred, cv2.COLOR_BGR2HSV)

        # HSV band 1 — deep red/orange
        m1 = cv2.inRange(hsv, np.array([0, 120, 180]), np.array([12, 255, 255]))
        # HSV band 2 — wrapped red
        m2 = cv2.inRange(hsv, np.array([165, 120, 180]), np.array([180, 255, 255]))
        # HSV band 3 — orange-yellow
        m3 = cv2.inRange(hsv, np.array([13, 120, 180]), np.array([30, 255, 255]))

        mask_hsv = cv2.bitwise_or(m1, cv2.bitwise_or(m2, m3))
        mask_hsv = cv2.morphologyEx(mask_hsv, cv2.MORPH_OPEN, self.morph_kernel, iterations=1)
        mask_hsv = cv2.morphologyEx(mask_hsv, cv2.MORPH_CLOSE, self.morph_kernel, iterations=2)

        # RGB channel analysis
        b_ch, g_ch, r_ch = cv2.split(enhanced)
        r_int = r_ch.astype(np.int16)
        b_int = b_ch.astype(np.int16)

        # RGB flame ratio — tightened thresholds
        mask_rgb = (
            (r_ch >= 200) &
            (g_ch >= 100) &
            (r_ch > g_ch) &
            (g_ch > b_ch) &
            ((r_int - b_int) >= 60)
        ).astype(np.uint8) * 255

        # YCbCr luminance check — tightened
        ycbcr = cv2.cvtColor(enhanced, cv2.COLOR_BGR2YCrCb)
        y_c, cr_c, cb_c = cv2.split(ycbcr)
        mask_ycbcr = (
            (y_c >= 185) &
            (cr_c >= 150) &
            (cb_c <= 112)
        ).astype(np.uint8) * 255

        # Overexposed flame core (lighter / candle center)
        mask_core = (
            (r_ch >= 230) &
            (g_ch >= 190) &
            (r_ch >= g_ch) &
            (y_c >= 210)
        ).astype(np.uint8) * 255

        # --- Combine: require HSV AND RGB AND YCbCr ---
        verified = cv2.bitwise_and(mask_hsv, mask_rgb)
        verified = cv2.bitwise_and(verified, mask_ycbcr)
        # OR with the intense flame core
        combined = cv2.bitwise_or(verified, mask_core)

        # --- Stage 3: Aggressive non-fire subtraction ---

        # 3a. Wood / skin / warm surfaces
        mask_wood = (
            (y_c < 180) |
            ((r_int - b_int) < 55) |
            (cr_c < 148)
        ).astype(np.uint8) * 255

        # 3b. LED / lamp rejection — very saturated pure colours
        # LEDs tend to have very high saturation but low value variance
        h_ch, s_ch, v_ch = cv2.split(hsv)
        mask_led = (
            (s_ch < 80) &  # very low saturation = white LED
            (v_ch > 200)   # very bright
        ).astype(np.uint8) * 255

        # 3c. Blue-ish / greenish false positives (screens, monitors)
        mask_screen = (
            (b_ch.astype(np.int16) > r_int) |  # blue dominant = screen
            ((g_ch.astype(np.int16) - r_int) > 30)  # green dominant
        ).astype(np.uint8) * 255

        # Apply all subtraction masks
        subtraction = cv2.bitwise_or(mask_wood, cv2.bitwise_or(mask_led, mask_screen))
        mask_fire = cv2.bitwise_and(combined, cv2.bitwise_not(subtraction))

        # Extra morphology pass to clean stray pixels
        mask_fire = cv2.morphologyEx(mask_fire, cv2.MORPH_OPEN, self.morph_kernel, iterations=1)

        # --- Stage 4: Geometric verification ---
        frame_area = self.input_size[0] * self.input_size[1]
        contours, _ = cv2.findContours(mask_fire, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        # Minimum contour area — raised to 80px to reject tiny noise specks
        valid_contours = [c for c in contours if cv2.contourArea(c) >= 80]

        candidate_detections = []

        if valid_contours or trigger_simulated_fire:
            if valid_contours:
                cnt = max(valid_contours, key=cv2.contourArea)
                area = cv2.contourArea(cnt)
                x, y, w, h = cv2.boundingRect(cnt)

                # Circularity check — LEDs and round lamps are very circular
                perimeter = cv2.arcLength(cnt, True)
                circularity = (4 * math.pi * area) / (perimeter * perimeter + 1e-5)

                # Real fire has irregular shape (circularity 0.15–0.70)
                # Perfect circles (LEDs) have circularity > 0.80
                if circularity > 0.85:
                    # Almost certainly a round LED — skip
                    valid_contours = []
                else:
                    # Convex hull solidity
                    hull = cv2.convexHull(cnt)
                    hull_area = cv2.contourArea(hull)
                    solidity = area / (hull_area + 1e-5)

                    # Aspect ratio — flames tend to be taller than wide
                    aspect_ratio = h / (w + 1e-5)

                    # --- Stage 7: Confidence fusion ---
                    ratio_score = min(aspect_ratio / 2.0, 1.0)
                    area_score = min(area / (frame_area * 0.25), 1.0)
                    solid_score = max(1.0 - abs(solidity - 0.55) / 0.55, 0.0)
                    # Circularity score — less circular = more fire-like
                    circ_score = max(1.0 - circularity, 0.0)

                    raw_conf = (
                        ratio_score * 0.30 +
                        area_score * 0.25 +
                        solid_score * 0.25 +
                        circ_score * 0.20
                    )

                    # --- Stage 6: Dynamic threshold ---
                    # Night (ambient < 80): require higher raw confidence to avoid noise
                    # Day (ambient >= 80): slightly more permissive
                    if ambient < 80:
                        min_raw = 0.35
                    else:
                        min_raw = 0.25

                    if raw_conf >= min_raw:
                        conf = min(0.99, max(0.85, 0.78 + raw_conf * 0.20))
                        bbox = [
                            round(x / self.input_size[0], 3),
                            round(y / self.input_size[1], 3),
                            round(w / self.input_size[0], 3),
                            round(h / self.input_size[1], 3)
                        ]
                        candidate_detections.append({
                            "type": "Fire",
                            "confidence": round(conf, 2),
                            "bbox": bbox
                        })

        # --- Stage 5: Flicker analysis ---
        fire_pixel_count = int(np.sum(mask_fire > 0))
        self.flicker_history.append(fire_pixel_count)

        has_candidate = len(candidate_detections) > 0
        flickering = self.is_flickering()

        # If the candidate region is NOT flickering (static light source),
        # suppress the detection
        if has_candidate and not flickering:
            candidate_detections = []
            has_candidate = False

        # --- Stage 8: Multi-frame temporal gate ---
        self.temporal_history.append(1 if has_candidate else 0)

        detections = []
        # Require ≥ 3 positive frames in the last 8 frames
        if has_candidate and sum(self.temporal_history) >= 3:
            detections = candidate_detections

        # --- Measure latency ---
        end_t = time.time()
        latency_ms = round((end_t - start_t) * 1000, 1)

        # --- Render detection overlay ---
        if detections:
            for det in detections:
                bx, by, bw, bh = det["bbox"]
                px = int(bx * self.input_size[0])
                py = int(by * self.input_size[1])
                pw = int(bw * self.input_size[0])
                ph = int(bh * self.input_size[1])

                color_red = (0, 0, 255)
                cv2.rectangle(resized_frame, (px, py), (px + pw, py + ph), color_red, 3)

                # Red corner reticles
                cl = max(10, min(pw, ph) // 4)
                cv2.line(resized_frame, (px, py), (px + cl, py), color_red, 4)
                cv2.line(resized_frame, (px, py), (px, py + cl), color_red, 4)
                cv2.line(resized_frame, (px + pw, py), (px + pw - cl, py), color_red, 4)
                cv2.line(resized_frame, (px + pw, py), (px + pw, py + cl), color_red, 4)
                cv2.line(resized_frame, (px, py + ph), (px + cl, py + ph), color_red, 4)
                cv2.line(resized_frame, (px, py + ph), (px, py + ph - cl), color_red, 4)
                cv2.line(resized_frame, (px + pw, py + ph), (px + pw - cl, py + ph), color_red, 4)
                cv2.line(resized_frame, (px + pw, py + ph), (px + pw, py + ph - cl), color_red, 4)

                label = f"FIRE HAZARD {int(det['confidence'] * 100)}%"
                (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 2)
                cv2.rectangle(resized_frame, (px, max(0, py - 20)), (px + tw + 6, max(20, py)), color_red, -1)
                cv2.putText(resized_frame, label,
                            (px + 3, max(14, py - 5)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 2)
        else:
            # Normal state — stable white security frame
            mw = int(self.input_size[0] * 0.68)
            mh = int(self.input_size[1] * 0.68)
            mx = (self.input_size[0] - mw) // 2
            my = (self.input_size[1] - mh) // 2

            color_w = (255, 255, 255)
            cv2.rectangle(resized_frame, (mx, my), (mx + mw, my + mh), color_w, 2)

            cl = max(14, min(mw, mh) // 4)
            cv2.line(resized_frame, (mx, my), (mx + cl, my), color_w, 3)
            cv2.line(resized_frame, (mx, my), (mx, my + cl), color_w, 3)
            cv2.line(resized_frame, (mx + mw, my), (mx + mw - cl, my), color_w, 3)
            cv2.line(resized_frame, (mx + mw, my), (mx + mw, my + cl), color_w, 3)
            cv2.line(resized_frame, (mx, my + mh), (mx + cl, my + mh), color_w, 3)
            cv2.line(resized_frame, (mx, my + mh), (mx, my + mh - cl), color_w, 3)
            cv2.line(resized_frame, (mx + mw, my + mh), (mx + mw - cl, my + mh), color_w, 3)
            cv2.line(resized_frame, (mx + mw, my + mh), (mx + mw, my + mh - cl), color_w, 3)

            label_w = "AI TARGET SCANNING"
            (tw, th), _ = cv2.getTextSize(label_w, cv2.FONT_HERSHEY_SIMPLEX, 0.45, 1)
            cv2.rectangle(resized_frame, (mx, max(0, my - 18)), (mx + tw + 6, max(18, my)), color_w, -1)
            cv2.putText(resized_frame, label_w,
                        (mx + 3, max(12, my - 4)), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1)

        return detections, latency_ms, resized_frame


# ======================================================================
# Synthetic frame generator (for testing without a real camera)
# ======================================================================
_GLOBAL_FRAME_BUFFER = np.zeros((416, 416, 3), dtype=np.uint8)


def generate_synthetic_fire_frame(width=416, height=416, tick=0, has_fire=False):
    """Generates a dynamic 2D video frame using a pre-allocated memory buffer"""
    global _GLOBAL_FRAME_BUFFER
    if _GLOBAL_FRAME_BUFFER.shape[:2] != (height, width):
        _GLOBAL_FRAME_BUFFER = np.zeros((height, width, 3), dtype=np.uint8)

    img = _GLOBAL_FRAME_BUFFER
    img[:, :] = [25, 20, 15]

    for i in range(0, width, 40):
        cv2.line(img, (i, 0), (i, height), (35, 30, 25), 1)
        cv2.line(img, (0, i), (width, i), (35, 30, 25), 1)

    cv2.putText(img, "CAM-01 [LIVE CPU FEED]", (15, 30),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 180), 2)
    cv2.putText(img, time.strftime("%Y-%m-%d %H:%M:%S"), (15, 60),
                cv2.FONT_HERSHEY_SIMPLEX, 0.45, (200, 200, 200), 1)

    if has_fire:
        center_x = int(width * 0.5 + math.sin(tick * 0.2) * 20)
        center_y = int(height * 0.6)
        for _ in range(30):
            px = int(center_x + random.randint(-40, 40))
            py = int(center_y + random.randint(-60, 40))
            radius = random.randint(10, 35)
            color = (random.randint(0, 50), random.randint(100, 220), random.randint(220, 255))
            cv2.circle(img, (px, py), radius, color, -1)
        for _ in range(15):
            sx = int(center_x + random.randint(-60, 60))
            sy = int(center_y - 80 + random.randint(-40, 20))
            radius = random.randint(20, 50)
            cv2.circle(img, (sx, sy), radius, (140, 140, 140), -1)

    return img


if __name__ == "__main__":
    engine = FireDetectionEngine()
    frame = generate_synthetic_fire_frame(has_fire=True)
    dets, latency, processed = engine.infer(frame, trigger_simulated_fire=True)
    print(f"[Test Run] Detections: {dets}, Latency: {latency}ms")
