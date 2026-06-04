# 👥 User Directory - Quản lý người dùng

## 📝 Mô tả
Ứng dụng quản lý người dùng với đầy đủ chức năng CRUD (Create, Read, Update, Delete) sử dụng JSONPlaceholder API.

## 🚀 Tính năng
- ✅ **READ**: Load danh sách users từ API, hiển thị dạng card
- ✅ **CREATE**: Form thêm user mới, POST lên API
- ✅ **UPDATE**: Click Edit, form điền sẵn data, PUT lên API
- ✅ **DELETE**: Click Delete, confirm dialog, DELETE API
- ✅ **SEARCH**: Lọc user theo tên hoặc email (client-side)
- ✅ **Loading states**: Skeleton loader khi đang fetch
- ✅ **Error handling**: Toast notification cho lỗi API
- ✅ **Responsive**: Giao diện đẹp trên mọi thiết bị

## 🛠️ Công nghệ sử dụng
- HTML5
- CSS3 (Grid, Flexbox, Animations)
- JavaScript ES6+ (Async/Await, Classes, Modules)
- [JSONPlaceholder API](https://jsonplaceholder.typicode.com) (Fake REST API)

## 📦 Cài đặt và chạy

### Yêu cầu
- Trình duyệt web hiện đại
- Kết nối Internet

### Cách chạy
```bash
# Mở trực tiếp file index.html
# Hoặc dùng Live Server trong VS Code
# Hoặc chạy local server:

python -m http.server 8000
# Truy cập http://localhost:8000