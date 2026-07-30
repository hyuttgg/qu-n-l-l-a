# 🚀 Hướng Dẫn Deploy Hệ Thống AI Phát Hiện Cháy Lên Render.com

Đã cấu hình sẵn toàn bộ file **`Dockerfile`**, **`render.yaml`** và chuẩn hóa dự án để đưa lên Render.com.

---

## 📌 BƯỚC 1: Đẩy Code Mới Nhất Lên GitHub

Mở Terminal trên máy tính (trong thư mục dự án) và chạy 3 dòng lệnh sau:

```bash
git add .
git commit -m "Configure Docker and Render deployment"
git push origin main
```

---

## 📌 BƯỚC 2: Tạo Web Service Trên Render.com

1. Truy cập trang quản trị Render: **[https://dashboard.render.com](https://dashboard.render.com)**
2. Đăng nhập bằng tài khoản **GitHub** của bạn.
3. Ở góc trên bên phải, nhấn nút **`New +`** ➔ Chọn **`Web Service`**.
4. Tìm và chọn kho lưu trữ GitHub dự án của bạn (`python` hoặc `ai-fire-detection`) ➔ Nhấn **`Connect`**.

---

## 📌 BƯỚC 3: Xấu Cấu Hình Render (Tự Động)

Render sẽ tự động đọc file **`Dockerfile`** có sẵn trong dự án:

- **Name**: `ai-fire-detection` *(hoặc tên tùy thích)*
- **Region**: `Singapore` *(cho tốc độ cao nhất)*
- **Language / Environment**: `Docker` *(Render tự động chọn)*
- **Instance Type**: `Free` *(Miễn phí 100%)*

👉 Nhấn nút **`Create Web Service`** ở phía dưới cùng!

---

## 🎉 HOÀN TẤT!

Render sẽ tự động cài đặt Node.js, Python, OpenCV và tự động tạo tên miền **HTTPS miễn phí** cho bạn:
👉 Dạng: **`https://ai-fire-detection-xxxx.onrender.com`**

Bây giờ bạn có thể dùng điện thoại truy cập đường link trên từ bất kỳ đâu trên thế giới để quét camera và nhận cảnh báo cháy thời gian thực!
