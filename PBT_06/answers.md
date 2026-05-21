# ĐÁP ÁN PHIẾU BÀI TẬP 06
**Họ tên:** Nguyễn Văn A  
**MSSV:** 123456  
**Lớp:** CNTT01  
**Track:** Bootstrap 5

---

## PHẦN A — ĐỌC HIỂU (20 điểm)

### Câu A1 (10đ) — Grid System

#### Bảng layout:

| Kích thước | < 768px (xs) | 768px - 991px (md) | ≥ 992px (lg) |
|------------|--------------|--------------------|---------------|
| Số cột | 12 | 12 | 12 |
| Box layout | 1 cột/hàng (full width) | 2 cột/hàng | 4 cột/hàng |
| Chi tiết | Box 1,2,3,4 mỗi box chiếm 12/12 | Box1+2, Box3+4 mỗi cặp chiếm 6/12 | Mỗi box chiếm 3/12 |

#### Giải thích:
- **`col-md-6`**: Từ breakpoint md (≥768px) trở lên, cột chiếm 6/12 = 50% chiều rộng
- **Không cần `col-sm-12`**: Vì Bootstrap mặc định các cột có `flex: 0 0 auto` và chiếm 100% width (tương đương col-12) trên màn hình < 576px (xs). `col-12` đã đảm bảo full width trên mọi kích thước nếu không có class khác override.

#### Cơ chế hoạt động:
```css
/* Mobile first: col-12 = 100% width */
/* Từ md: col-md-6 = 50% width */
/* Từ lg: col-lg-3 = 25% width */
Câu A2 (10đ) — Utilities & Components
1. Giải thích d-none d-md-block
Màn hình	Hiển thị
< 768px (xs/sm)	Ẩn (d-none)
≥ 768px (md/lg/xl)	Hiện dạng block (d-md-block)
Use case: Sidebar chỉ hiện trên desktop, ẩn trên mobile.

2. 5 Spacing Utilities
Class	Giá trị	Ý nghĩa
mt-3	margin-top: 1rem (16px)	Tạo khoảng cách phía trên
px-4	padding-left/right: 1.5rem (24px)	Padding ngang
mb-auto	margin-bottom: auto	Đẩy element lên trên trong flex
py-2	padding-top/bottom: 0.5rem (8px)	Padding dọc
ms-5	margin-left: 3rem (48px)	Tạo thụt đầu dòng
Quy tắc: {p/m}{t/b/s/e/x/y}-{size}

t: top, b: bottom, s: start (left), e: end (right)

x: left+right, y: top+bottom

3. So sánh Container
Class	Đặc điểm	Use case
.container	Responsive width, có max-width tại mỗi breakpoint	Nội dung chính, có margin auto
.container-fluid	width: 100% mọi lúc	Full-width sections, hero banners
.container-md	100% width khi < md, fixed width khi ≥ md	Khi muốn container chỉ áp dụng từ md trở lên
PHẦN C — PHÂN TÍCH (20 điểm)
Câu C1 (10đ) — Tùy biến Bootstrap
1. Quy trình đổi màu $primary sang #E63946
Cách 1: Dùng SASS (Recommended)

bash
# 1. Cài đặt Bootstrap SASS
npm install bootstrap@5.3.0

# 2. Tạo file custom.scss
scss
// custom.scss
$primary: #E63946;

// Import Bootstrap
@import "bootstrap/scss/bootstrap";
bash
# 3. Compile SASS
npx sass custom.scss custom.css
Cách 2: Dùng CSS Variables (Override)

css
/* Tạo file override.css */
:root {
    --bs-primary: #E63946;
    --bs-primary-rgb: 230, 57, 70;
}

.btn-primary {
    background-color: #E63946;
    border-color: #E63946;
}
2. Tại sao KHÔNG nên override trực tiếp?
Vấn đề	Giải thích
Thiếu nhất quán	Không update được component khác dùng $primary (hover, focus, disabled)
Specificity issues	Dễ bị override bởi Bootstrap classes khác
Maintainability	Khó maintain khi có nhiều component
Missing variants	Không tạo được btn-primary:hover, btn-primary:focus tự động
Code duplication	Phải viết lại nhiều rules
SASS variables → Tự động tạo toàn bộ variants + components.

Câu C2 (10đ) — So sánh CSS thuần vs Bootstrap
Code CSS thuần cho Navbar + Product Card
css
/* Navbar */
.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background: white;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.nav-menu {
    display: flex;
    gap: 1.5rem;
    list-style: none;
}

@media (max-width: 768px) {
    .nav-menu {
        display: none;
        flex-direction: column;
        position: absolute;
        top: 60px;
        left: 0;
        width: 100%;
        background: white;
    }
    .nav-menu.active {
        display: flex;
    }
}

/* Product Card */
.card {
    border: 1px solid #ddd;
    border-radius: 8px;
    overflow: hidden;
    transition: transform 0.3s;
}

.card:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.card-img {
    width: 100%;
    height: 200px;
    object-fit: cover;
}

.card-body {
    padding: 1rem;
}
So sánh chi tiết
Tiêu chí	CSS thuần	Bootstrap
Số dòng CSS	~50 dòng (cho 2 components)	0 dòng (dùng class có sẵn)
Thời gian phát triển	~20-30 phút	~5-10 phút
Khả năng tùy biến	Rất cao, unlimited	Giới hạn trong framework, cần SASS để tùy biến sâu
File size	~2-3 KB (minified)	~250 KB (full Bootstrap)
Responsive complexity	Phải tự viết media queries	Dùng class responsive có sẵn
Khi nào NÊN dùng Bootstrap
✅ Nên dùng khi:

Prototype nhanh - Cần MVP trong thời gian ngắn

Không có designer - Bootstrap có sẵn design system

Responsive là ưu tiên - Grid system mạnh mẽ

Đội ngũ lớn - Code đồng nhất, dễ maintain

Admin dashboard - Components có sẵn (modal, dropdown, tooltip)

Khi nào KHÔNG NÊN dùng Bootstrap
❌ Không nên dùng khi:

Design độc đáo - Bootstrap có "Bootstrap look", khó tùy chỉnh sâu

Performance critical - Framework nặng, nhiều unused CSS

Project nhỏ - Landing page đơn giản không cần framework

Yêu cầu custom animations - Bootstrap animation limited

Sản phẩm cần unique identity - Tránh giống hàng loạt website khác

📝 Tổng kết
Bootstrap phù hợp cho prototype, admin dashboard, team projects

CSS thuần phù hợp cho custom designs, performance-critical, small projects

Hybrid approach: Bootstrap + custom CSS thường là best practice