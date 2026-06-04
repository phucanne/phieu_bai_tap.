# 📸 Infinite Scroll Gallery - Thư viện ảnh cuộn vô tận

## 📝 Mô tả
Ứng dụng thư viện ảnh với tính năng **Infinite Scroll** (cuộn vô tận), **Lazy Loading** (tải ảnh khi cần), và **Lightbox** (xem ảnh lớn). Sử dụng JSONPlaceholder Photos API.

## 🚀 Tính năng
- ✅ **Load 20 ảnh đầu tiên** khi mở trang
- ✅ **Infinite Scroll**: Tự động load thêm 20 ảnh khi cuộn gần đáy
- ✅ **Loading Indicator**: Hiển thị "đang tải thêm..." khi fetch
- ✅ **Lazy Loading**: Ảnh chỉ load khi xuất hiện trong viewport
- ✅ **Lightbox Modal**: Click ảnh để xem ảnh lớn
- ✅ **Responsive Grid**: 4 cột desktop, 2 cột tablet, 1 cột mobile
- ✅ **Keyboard Navigation**: Mũi tên trái/phải để chuyển ảnh, ESC để đóng

## 🛠️ Công nghệ sử dụng
- HTML5
- CSS3 (Grid, Flexbox, Animations)
- JavaScript ES6+ (Async/Await, Classes, IntersectionObserver)
- [JSONPlaceholder API](https://jsonplaceholder.typicode.com/photos)

## 📦 Cài đặt và chạy

### Yêu cầu
- Trình duyệt web hiện đại (Chrome, Firefox, Safari, Edge)
- Kết nối Internet

### Cách chạy
```bash
# Mở trực tiếp file index.html
# Hoặc dùng Live Server trong VS Code
# Hoặc chạy local server:

python -m http.server 8000
# Truy cập http://localhost:8000
Endpoint: https://jsonplaceholder.typicode.com/photos
Method: GET
Parameters:
  - _page: Số trang (bắt đầu từ 1)
  - _limit: Số lượng ảnh mỗi trang