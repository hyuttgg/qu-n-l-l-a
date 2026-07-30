# 🔥 AI Fire Detection & Management Platform (Hệ Thống Quản Lý & Phát Hiện Lửa AI)

Hệ thống giám sát và cảnh báo cháy khẩn cấp ứng dụng công nghệ **AI Computer Vision (OpenCV + Multi-Spectral Quad Verification Engine)** và kết nối truyền thông thời gian thực **Socket.io**.

---

### ✨ Tính Năng Nổi Bật

- 🚀 **Phát Hiện Ngọn Lửa AI Siêu Nhạy**: Tích hợp thuật toán nhận diện phổ màu đa tầng (HSV 3-band, RGB Luminous Ratio, YCbCr Chrominance & CIE LAB Intensity Matrix) kết hợp phân tích đặc trưng bao lồi `Convex Hull Solidity`.
- 🛡️ **Tối Ưu Hoá Cho Máy Cấu Hình Yếu**: Tốc độ xử lý ma trận siêu nhanh ($< 0.8 \text{ ms}$/frame), giữ CPU luôn dưới 15% mà không làm đơ máy.
- 🎯 **Khung Định Vị Chuyển Màu Thông Minh**:
  - **⬜ Khung Trắng (`AI TARGET SCANNING`)**: Hiện ở trạng thái bình thường/quét an toàn.
  - **🟥 Khung Đỏ (`FIRE HAZARD XX%`)**: Tự động chuyển màu đỏ và bám theo ngọn lửa khi có sự cố.
- 📱 **QR Code Mobile Bridge**: Quét mã QR bằng Camera Điện Thoại (iPhone/Android) để biến điện thoại thành camera quét lửa không cần cài App.
- 🚨 **Cảnh Báo Khẩn Cấp**: Đèn còi báo động Siren, âm thanh tiếng Việt và gửi email thông báo sự cố tức thì.

---

### 🛠️ Công Nghệ Sử Dụng

- **Frontend**: React 19, Vite, TailwindCSS, Three.js (WebGL Glass Canvas), Lucide Icons.
- **Backend**: Node.js, Express, Socket.io, TypeScript, MongoDB Atlas.
- **AI Service**: Python 3.10+, OpenCV, NumPy, Socket.io Client.
- **Cloud Deployment**: Docker Multi-stage, Render.com.

---

### 🚀 Khởi Động Dự Án

```bash
# 1. Start Backend Server
cd backend
npm install
npm run dev

# 2. Start React Frontend
cd frontend
npm install
npm run dev

# 3. Start AI Detection Service
cd ai-service
pip install -r requirements.txt
python socket_client.py
```

---

### 🌐 Deploy Lên Cloud (Render.com)

Xem chi tiết hướng dẫn deploy miễn phí tại [RENDER_DEPLOY_GUIDE.md](RENDER_DEPLOY_GUIDE.md).

Developed by **Khanh 2007** © 2026.
