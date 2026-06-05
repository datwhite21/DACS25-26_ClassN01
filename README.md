# VibeFlight - Hệ Thống Đặt Vé Máy Bay & Khách Sạn Trực Tuyến

Chào mừng bạn đến với **VibeFlight** - Ứng dụng web trực tuyến hỗ trợ đặt vé máy bay và phòng khách sạn, được xây dựng trên nền tảng Full-stack hiện đại nhằm mang lại trải nghiệm tối ưu nhất cho người dùng.

---

## ✈️ Tính năng nổi bật

### 1. Dành cho Khách Hàng (Customer Page)
* **Tìm kiếm chuyến bay thông minh**: Hỗ trợ tìm kiếm chuyến bay một chiều (One-way) và khứ hồi (Roundtrip) của nhiều hãng hàng không, hiển thị thông tin thời gian và số ghế trống trực quan.
* **Lựa chọn hạng vé chuyên sâu**: Phân tách quyền lợi và dịch vụ đi kèm cho từng hạng vé như **ECO** (Tiết kiệm), **DELUXE** (Phổ thông đặc biệt) và **SKYBOSS** (Thương gia).
* **Quản lý hành lý và dịch vụ**: Đặt thêm hành lý ký gửi theo hạn mức (20kg, 30kg, 40kg) với giá cước tự động tính toán.
* **Sơ đồ chọn ghế online**: Trải nghiệm chọn chỗ ngồi tương tác trực quan trước khi bay, phân tách màu sắc và vị trí ghế trống.
* **Simulate Thanh toán (Sandbox)**: Trình giả lập thanh toán thẻ tín dụng bảo mật, hỗ trợ kiểm thử luồng đặt vé nhanh chóng.
* **Xuất thẻ lên tàu bay (Boarding Pass)**: Sau khi thanh toán thành công, hệ thống tự động xuất thẻ lên tàu bay chứa mã đặt chỗ (PNR) độc bản, thông tin ghế ngồi và tên hành khách chính xác (có thể in hoặc lưu file PDF).
* **Tìm & Đặt phòng khách sạn**: Tìm kiếm phòng nghỉ cao cấp theo thành phố, xem chi tiết quyền lợi và mô phỏng đặt phòng.
* **Hệ thống Mã giảm giá (Coupons)**: Tự động tặng mã giảm giá cho thành viên mới, áp dụng giảm trừ trực tiếp trên hóa đơn đặt vé máy bay hoặc phòng khách sạn.
* **Cẩm nang du lịch (Articles)**: Trang tin tức, mẹo vặt hữu ích hỗ trợ chuyến đi với giao diện đọc chi tiết bài viết sinh động, gợi ý tin liên quan.
* **Trang hồ sơ cá nhân**: Quản lý thông tin tài khoản, danh sách lịch sử đặt vé máy bay và phòng khách sạn đã đặt.

### 2. Dành cho Quản trị viên (Admin Dashboard)
* Truy cập trang quản trị tại `/admin`.
* Quản lý trạng thái và danh sách đơn đặt vé máy bay (Bookings).
* Quản lý trạng thái và thông tin đặt phòng khách sạn (Hotel Bookings).
* Tra cứu thông tin khách hàng, thống kê số liệu đặt vé theo thời gian thực.

---

## 🛠️ Công nghệ sử dụng

### 💻 Frontend
* **Core**: React.js 18 (Vite Bundler).
* **Styling**: Tailwind CSS & Lucide Icons (Giao diện Premium, hiệu ứng mượt mà, hỗ trợ thiết bị di động).
* **Routing**: React Router DOM v6.
* **HTTP Client**: Axios (Kết nối bất đồng bộ API backend).

### ⚙️ Backend
* **Framework**: Spring Boot 3 (Java 21).
* **ORM & Database Access**: Spring Data JPA & Hibernate.
* **Database**: MySQL.
* **Security**: Hỗ trợ xác thực người dùng tùy chỉnh và đăng nhập nhanh bằng Google OAuth.

---

## ⚙️ Hướng dẫn Cài đặt & Chạy ứng dụng

### 1. Chuẩn bị môi trường
* **Java**: Cài đặt Java JDK 17 hoặc JDK 21 (Đã được tích hợp sẵn nếu chạy bằng runner scripts).
* **Node.js**: Phiên bản 18 trở lên (để chạy frontend).
* **Database**: Cài đặt MySQL Server (ví dụ: XAMPP, Laragon hoặc MySQL Community Server) đang chạy trên cổng mặc định `3306`.

### 2. Thiết lập cơ sở dữ liệu
Hệ thống được cấu hình tự động tạo Database nếu chưa tồn tại. Tuy nhiên, để đảm bảo kết nối hoạt động ổn định:
1. Khởi động MySQL Server của bạn (ví dụ trên XAMPP Control Panel).
2. Tạo database tên là `flight_booking` (Nếu không tạo, Spring Boot cũng sẽ tự động tạo thông qua thuộc tính `createDatabaseIfNotExist=true` trong cấu hình).
3. Đảm bảo tài khoản MySQL mặc định là:
   * **Username**: `root`
   * **Password**: *(để trống)*

---

### 3. Chạy ứng dụng bằng Runner Scripts (Khuyên dùng)
Dự án được trang bị sẵn 2 kịch bản PowerShell để bạn chạy nhanh cả hai phía chỉ bằng một cú nhấp chuột:

* **Chạy Backend**:
  Mở thư mục `backend`, click chuột phải vào file `run_backend.ps1` và chọn **Run with PowerShell** (Hoặc chạy lệnh `powershell -File .\run_backend.ps1` trong terminal). Script sẽ tự động nhận diện JDK, cài đặt Maven nếu thiếu và chạy Spring Boot trên cổng `8080`.
  
* **Chạy Frontend**:
  Mở thư mục `frontend`, click chuột phải vào file `run_frontend.ps1` và chọn **Run with PowerShell** (Hoặc chạy lệnh `powershell -File .\run_frontend.ps1` trong terminal). Script sẽ tự cài `node_modules` nếu thiếu và khởi chạy Vite trên cổng `3000`.

---

### 4. Chạy ứng dụng bằng các câu lệnh thủ công

#### Bước A: Chạy Backend (Spring Boot)
1. Mở terminal tại thư mục `backend`.
2. Chạy lệnh build và khởi động:
   ```bash
   mvn clean spring-boot:run
   ```
3. Sau khi khởi động thành công, hệ thống sẽ chạy trên: `http://localhost:8080/`. Dữ liệu mẫu (mã sân bay, chuyến bay demo, khách sạn mẫu, coupon) sẽ tự động được thêm vào cơ sở dữ liệu từ file `data.sql`.

#### Bước B: Chạy Frontend (React)
1. Mở terminal tại thư mục `frontend`.
2. Cài đặt các gói thư viện cần thiết:
   ```bash
   npm install
   ```
3. Chạy chế độ phát triển (Development):
   ```bash
   npm run dev
   ```
4. Truy cập ứng dụng tại địa chỉ: `http://localhost:3000/`.

---

## 🌐 Mở rộng: Truy cập từ thiết bị khác ngoài Internet
Nếu muốn mở ứng dụng trên điện thoại hoặc máy tính khác khi không dùng chung mạng Wi-Fi:

1. **Khởi chạy Frontend ở chế độ public**:
   ```bash
   npm run dev -- --host
   ```
2. **Sử dụng Localtunnel để mở cổng**:
   * Cổng frontend: `npx localtunnel --port 3000`
   * Cổng backend: `npx localtunnel --port 8080`
3. Cấu hình lại biến `API_BASE_URL` trong frontend trỏ về địa chỉ đường hầm của Backend để dữ liệu liên thông hoàn hảo từ ngoài Internet.
