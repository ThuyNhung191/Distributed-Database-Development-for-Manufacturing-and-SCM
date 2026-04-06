# Hệ Thống Quản Lý Kho Chuỗi Cung Ứng (SCM) Theo Mô Hình CSDL Phân Tán

Đây là kho lưu trữ chứa toàn bộ mã nguồn và tài liệu của **Đồ án: Phát triển cơ sở dữ liệu phân tán cho Quản lý Sản xuất và Chuỗi Cung Ứng (SCM)**. Dự án tập trung vào việc quản lý hàng tồn kho, đồng bộ hóa dữ liệu và cung cấp giao diện hiển thị cho các chi nhánh trải dài ở các khu vực (Miền Bắc, Miền Trung, Miền Nam).

## 🌟 Các tính năng nổi bật
Dự án được xây dựng dựa trên việc ứng dụng sâu các kỹ thuật của **Cơ Sở Dữ Liệu Phân Tán (Distributed Database)** kết hợp với giao diện Web:

1. **Phân tán & Đồng bộ dữ liệu liên miền:**
   - Xây dựng mô hình phân tán theo khu vực địa lý cho các chi nhánh (Ví dụ: Miền Nam - MN, Miền Bắc - MB).
   - Truy vấn chéo (Cross-regional sync) theo thời gian thực sử dụng **Linked Servers** trong SQL Server.
   - Các file SQL chứa nhiều Transaction và **Stored Procedures** tối ưu cho việc chèn, cập nhật tồn kho phân tán một cách đồng nhất.

2. **Bảo mật và phân quyền:**
   - Thực thi các chuẩn mực bảo mật dữ liệu cấp cơ sở dữ liệu.
   - Hạn chế quyền truy cập/xem vào các dữ liệu nhạy cảm (như tài chính, doanh thu) tùy thuộc vào phân quyền của nhân viên/chi nhánh.

3. **Cơ chế tự động hóa bằng Triggers:**
   - Sử dụng Database Triggers để tự động bảo vệ các quy tắc nghiệp vụ (Business Logics).
   - Ví dụ: Ngăn chặn xuất/nhập kho nếu số lượng hàng tồn không thỏa mãn, tự động update số lượng kho tổng,...

4. **Ứng dụng Website (SCM WebApp):**
   - **Backend Server:** Node.js phục vụ API tương tác với tầng Cơ Sở Dữ Liệu bằng các trình điều khiển kết nối thích hợp.
   - **Giao diện Dashboard:** Cho phép minh họa các thay đổi, báo cáo tồn kho tại các khu vực theo thời gian thực và quản lý xuất/nhập hàng dễ dàng.

## 📂 Tổ chức thư mục chính

- `SCM_WebApp/`: Toàn bộ mã nguồn Web (Frontend/Backend) để làm giao diện quản trị SCM.
- `*.sql`: Các đoạn mã SQL để cài đặt hệ thống (bao gồm các script cho Views, Triggers, Updates như `setup_views.sql`, `MN_Dashboard_View.sql`, `MN_Trigger_Update.sql`, `MB_Updates.sql`, v.v.).
- `*.docx` / `*.pdf`: Các tài liệu đề cương đồ án, báo cáo chi tiết kỹ thuật chuyên sâu về Cơ Sở Dữ Liệu Phân Tán.

## 🚀 Hướng dẫn cơ bản cài đặt

### 1. Phía Cơ Sở Dữ Liệu (SQL Server)
- Triển khai các Database Instance tượng trưng cho từng phân mảnh (Server gốc, Sub-server Miền Bắc, Sub-server Miền Nam).
- Tạo Linked Server giữ các CSDL.
- Chạy lần lượt các script trong repo để tạo cấu trúc Bảng, Cài đặt `Views`, `Stored Procedures` và `Triggers`.

### 2. Phía Web App
- Di chuyển vào thư mục Web
  ```bash
  cd SCM_WebApp/backend
  ```
- Cài đặt thư viện:
  ```bash
  npm install
  ```
- Khởi động server:
  ```bash
  npm start
  ```
*(Đảm bảo cấu hình chuỗi kết nối Database bên trong backend đã dẫn vào đúng địa chỉ IP/Credentials của Server SQL)*.

---
*Dự án đang trong quá trình hoàn thiện đồ án và phát triển.*
