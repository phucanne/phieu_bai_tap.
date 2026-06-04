# 📊 Multi-API Dashboard

## 📝 Mô tả
Dashboard tổng hợp dữ liệu từ 3 API khác nhau:
1. **JSONPlaceholder Users** - Danh sách người dùng mẫu
2. **Open-Meteo Weather** - Thời tiết thực tế tại Hà Nội
3. **Random User Generator** - Người dùng ngẫu nhiên từ nhiều quốc gia

## 🚀 Tính năng
- ✅ **Promise.allSettled()**: Gọi song song 3 APIs, 1 API lỗi không ảnh hưởng widget khác
- ✅ **Loading tổng thể**: Hiển thị overlay khi đang fetch tất cả APIs
- ✅ **Widget độc lập**: Mỗi widget có trạng thái riêng (loading/success/error)
- ✅ **Refresh All**: Nút cập nhật toàn bộ dữ liệu
- ✅ **Hiển thị thời gian**: "Data loaded in X ms"
- ✅ **Retry từng widget**: Có thể thử lại widget bị lỗi
- ✅ **Responsive design**: Giao diện đẹp trên mọi thiết bị

## 🛠️ Công nghệ sử dụng
- HTML5
- CSS3 (Grid, Flexbox, Animations)
- JavaScript ES6+ (Promise.allSettled, Async/Await, Classes)
- Các API miễn phí:
  - [JSONPlaceholder](https://jsonplaceholder.typicode.com)
  - [Open-Meteo](https://open-meteo.com)
  - [Random User Generator](https://randomuser.me)

## 📦 Cài đặt và chạy

```bash
# Mở trực tiếp file index.html
# Hoặc dùng Live Server
# Hoặc chạy local server:

python -m http.server 8000
# Truy cập http://localhost:8000