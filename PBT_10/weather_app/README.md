# 🌤️ Weather App - Ứng dụng Thời Tiết

## 📝 Mô tả
Ứng dụng tra cứu thời tiết hiện tại cho các thành phố trên toàn thế giới sử dụng API miễn phí wttr.in.

## 🚀 Tính năng
- ✅ Nhập tên thành phố và tra cứu thời tiết
- ✅ Hiển thị nhiệt độ, độ ẩm, tốc độ gió, cảm giác như, tầm nhìn
- ✅ Hiển thị icon thời tiết trực quan
- ✅ 3 trạng thái: Loading, Success, Error
- ✅ Lưu lịch sử 5 thành phố gần nhất vào LocalStorage
- ✅ Click vào lịch sử để tra cứu lại
- ✅ Responsive trên mọi thiết bị

## 🛠️ Công nghệ sử dụng
- HTML5
- CSS3 (Flexbox, Grid, Animations)
- JavaScript ES6+ (Async/Await, Fetch API, Classes)
- API: [wttr.in](https://wttr.in) (miễn phí, không cần API key)

## 📦 Cài đặt và chạy

### Yêu cầu
- Trình duyệt web hiện đại (Chrome, Firefox, Safari, Edge)
- Kết nối Internet

### Cách chạy
1. Clone hoặc tải folder `weather_app`
2. Mở file `index.html` bằng trình duyệt
3. Hoặc dùng Live Server trong VS Code

```bash
# Nếu dùng Python
python -m http.server 8000

# Nếu dùng Node.js
npx serve .

# Sau đó truy cập http://localhost:8000