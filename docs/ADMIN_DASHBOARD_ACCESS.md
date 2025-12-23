# 🔐 Hướng Dẫn Truy Cập Admin Dashboard

## 📋 Tổng Quan

Admin Dashboard là hệ thống quản trị dành riêng cho **Super Admin** để theo dõi, quản lý và kiểm soát toàn bộ website. Dashboard được bảo vệ bởi hệ thống xác thực riêng biệt và chỉ có thể truy cập bởi tài khoản có role `super_admin`.

---

## ✅ Yêu Cầu

### 1. Quyền Truy Cập
- **Bắt buộc**: Tài khoản phải có role `super_admin`
- **Không đủ quyền**: Tài khoản `user` hoặc `admin` sẽ bị từ chối truy cập
- **OAuth Users**: Tài khoản đăng nhập qua OAuth (Google, Facebook, Microsoft) không thể truy cập admin dashboard vì không có password

### 2. Tài Khoản
- Phải có email và password (không phải OAuth-only account)
- Phải được set role `super_admin` trong database

---

## 🚀 Cách Truy Cập

### Phương Thức 1: Từ Settings Page (Khuyến Nghị)

1. **Đăng nhập** vào website với tài khoản `super_admin`
2. Truy cập **Settings** (`/settings`)
3. Trong sidebar, tìm mục **"Admin Dashboard"** (chỉ hiển thị cho `super_admin`)
4. Click vào link để chuyển đến trang đăng nhập admin
5. **Đăng nhập lại** với email và password của tài khoản `super_admin`
6. Sau khi đăng nhập thành công, bạn sẽ được chuyển đến dashboard

### Phương Thức 2: Truy Cập Trực Tiếp

1. Truy cập URL: `/admin/login`
2. Nhập **email** và **password** của tài khoản `super_admin`
3. Click **"Login"**
4. Sau khi xác thực thành công, bạn sẽ được chuyển đến `/admin`

**Lưu ý**: Ngay cả khi đã đăng nhập ở trang chủ, bạn vẫn phải đăng nhập lại ở trang admin để tạo session riêng cho admin dashboard.

---

## 📍 Các Trang Trong Dashboard

Sau khi đăng nhập thành công, bạn có thể truy cập các trang sau:

### 1. **Dashboard Overview** (`/admin`)
- Tổng quan về tình trạng website
- Thống kê: Total Users, Active Users, Files Processed, Jobs, Error Rate, System Status
- Export dữ liệu: CSV, XLSX

### 2. **Usage Statistics** (`/admin/stats`)
- Thống kê sử dụng tools
- Requests per day/week/month
- Success vs Failed jobs
- Average processing time
- Export dữ liệu: CSV, XLSX

### 3. **User Management** (`/admin/users`)
- Danh sách tất cả users
- Xem thông tin chi tiết: Email, Role, Country, Auth Method, Sessions
- Thay đổi role: Promote/Demote users (chỉ `super_admin` mới có quyền)
- Export dữ liệu: CSV, XLSX
- **Lưu ý**: Không thể tự demote chính mình khỏi `super_admin`

### 4. **System Monitoring** (`/admin/system`)
- Trạng thái hệ thống: Database, Queue Workers, Storage, API Response
- Health checks và monitoring
- Export dữ liệu: CSV, XLSX

### 5. **Audit Log** (`/admin/audit-log`)
- Lịch sử các hành động quan trọng
- Filter theo: User, Action, Time
- Actions: LOGIN, LOGOUT, CHANGE_ROLE, UPLOAD_FILE, PROCESS_FILE
- Export dữ liệu: CSV, XLSX

### 6. **Feature Flags** (`/admin/features`)
- Bật/tắt tính năng toàn cục hoặc theo role
- Quản lý feature flags mà không cần deploy lại
- Real-time toggle

### 7. **Billing & Usage** (`/admin/billing`)
- Theo dõi usage: Total Requests, Storage Used
- Usage theo tool và user
- Chuẩn bị cho billing models (Free/Pro/Enterprise)
- Export dữ liệu: CSV, XLSX

### 8. **Queue Monitoring** (`/admin/queue-monitoring`)
- Giám sát queue workers
- Trạng thái jobs trong queue

---

## 🔒 Bảo Mật

### Session Management
- Admin dashboard sử dụng **session riêng biệt** (`admin_session_id` cookie)
- Session độc lập với session của user thông thường
- Session timeout: **24 giờ**
- Cookie settings:
  - `httpOnly: true` (không thể truy cập từ JavaScript)
  - `secure: true` (chỉ gửi qua HTTPS trong production)
  - `sameSite: "lax"` (bảo vệ CSRF)
  - `path: "/"` (accessible trên tất cả routes)

### Access Control
- **Server-side protection**: Tất cả routes `/admin/*` được bảo vệ ở layout level
- **Client-side check**: `AdminLayoutWrapper` kiểm tra session trước khi render
- **API protection**: Tất cả API routes `/api/admin/*` yêu cầu `admin_session_id` cookie
- **Role validation**: Chỉ `super_admin` mới có thể tạo admin session

### Logging
- Tất cả attempts đăng nhập admin đều được log
- Failed login attempts được ghi lại với lý do (user not found, not super_admin, wrong password, etc.)
- Audit log ghi lại tất cả actions quan trọng (CHANGE_ROLE, etc.)

---

## 🛠️ Tính Năng Dashboard

### Navigation
- **Sidebar**: Navigation menu bên trái với tất cả các trang
- **Header**: Hiển thị email và role của admin, nút "Back to Tools", "Logout"
- **Language Switcher**: Chuyển đổi ngôn ngữ EN/VI (trong sidebar)
- **Dark/Light Mode**: Toggle theme (trong sidebar)

### Export Data
- **CSV Export**: Export dữ liệu dạng CSV
- **XLSX Export**: Export dữ liệu dạng Excel
- Available trên: Dashboard, Stats, Users, System, Audit Log, Billing

### Responsive Design
- Desktop-first design
- Responsive cho tablet và mobile
- Sidebar có thể collapse trên mobile

---

## ⚠️ Troubleshooting

### Vấn Đề: "Access denied. Super admin only."
**Nguyên nhân**: Tài khoản không có role `super_admin`

**Giải pháp**:
1. Kiểm tra role trong database:
   ```sql
   SELECT id, email, role FROM "User" WHERE email = 'your-email@example.com';
   ```
2. Update role thành `super_admin`:
   ```sql
   UPDATE "User" SET role = 'super_admin' WHERE email = 'your-email@example.com';
   ```

### Vấn Đề: "Wrong email or password"
**Nguyên nhân có thể**:
- Email hoặc password sai
- Tài khoản là OAuth-only (không có password)

**Giải pháp**:
1. Kiểm tra email và password
2. Nếu là OAuth account, cần tạo password mới hoặc tạo tài khoản mới với email/password

### Vấn Đề: Không thể đăng nhập sau khi đã đăng nhập ở trang chủ
**Nguyên nhân**: Admin dashboard yêu cầu session riêng

**Giải pháp**: Đây là hành vi bình thường. Bạn phải đăng nhập lại ở `/admin/login` để tạo admin session.

### Vấn Đề: Cookie không được set
**Nguyên nhân có thể**:
- Browser chặn cookies
- HTTPS required trong production
- Domain mismatch

**Giải pháp**:
1. Kiểm tra browser settings (allow cookies)
2. Đảm bảo đang dùng HTTPS trong production
3. Clear cookies và thử lại
4. Kiểm tra console logs để xem cookie có được set không

### Vấn Đề: Redirect loop
**Nguyên nhân**: Session không được validate đúng

**Giải pháp**:
1. Clear cookies (`admin_session_id`)
2. Đăng nhập lại
3. Kiểm tra server logs để xem lỗi validation

---

## 📝 Lưu Ý Quan Trọng

1. **Không share admin credentials**: Admin dashboard có quyền cao nhất, không được chia sẻ credentials
2. **Logout sau khi sử dụng**: Luôn logout khỏi admin dashboard sau khi hoàn thành công việc
3. **Audit trail**: Tất cả actions đều được log trong Audit Log
4. **Self-protection**: Không thể tự demote chính mình khỏi `super_admin` role
5. **Session timeout**: Admin session sẽ hết hạn sau 24 giờ, cần đăng nhập lại
6. **OAuth limitation**: Tài khoản chỉ đăng nhập qua OAuth không thể truy cập admin dashboard

---

## 🔗 URLs

- **Admin Login**: `/admin/login`
- **Dashboard**: `/admin`
- **Stats**: `/admin/stats`
- **Users**: `/admin/users`
- **System**: `/admin/system`
- **Audit Log**: `/admin/audit-log`
- **Features**: `/admin/features`
- **Billing**: `/admin/billing`
- **Queue Monitoring**: `/admin/queue-monitoring`

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề khi truy cập admin dashboard:

1. Kiểm tra server logs để xem chi tiết lỗi
2. Kiểm tra browser console để xem client-side errors
3. Verify role trong database
4. Kiểm tra cookie settings trong browser
5. Thử clear cache và cookies

---

**Last Updated**: 2024-12-13  
**Version**: 1.0







