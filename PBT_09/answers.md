📋 PHẦN A + C - ANSWERS
PHẦN A — KIỂM TRA ĐỌC HIỂU (15 điểm)
Câu A1 (5đ) — DOM Tree
1. DOM Tree sơ đồ cây:

text
                                    document
                                       │
                                   html
                                       │
                                   body
                                       │
                                  div#app
                                       │
                    ┌──────────────────┼──────────────────┐
                    │                  │                  │
                 header              (text)              main
                    │                  │                  │
                 h1 "Todo App"      (newline)          form#todoForm
                    │                  │                  │
                  nav                (text)         ┌────┼────┐
                    │                               │         │
        ┌───────────┼───────────┐               input     button "Add"
        │           │           │           #todoInput
       a "All"     a "Active"   a "Completed"    │
                    (text)                        (text)
                       │
                     (newline)
                       │
                     ul#todoList
                       │
          ┌────────────┴────────────┐
          │                         │
     li.todo-item              li.todo-item.completed
     "Learn HTML"               "Learn CSS"
2. querySelector cho mỗi yêu cầu:

javascript
// Chọn thẻ <h1>
document.querySelector('h1');
// Hoặc
document.querySelector('#app h1');

// Chọn input trong form
document.querySelector('#todoForm input');
// Hoặc
document.querySelector('#todoInput');

// Chọn tất cả .todo-item
document.querySelectorAll('.todo-item');

// Chọn link đang active
document.querySelector('a.active');
// Hoặc
document.querySelector('nav a.active');

// Chọn <li> đầu tiên trong #todoList
document.querySelector('#todoList li:first-child');
// Hoặc
document.querySelector('#todoList li:first-of-type');

// Chọn tất cả <a> bên trong <nav>
document.querySelectorAll('nav a');
Câu A2 (5đ) — innerHTML vs textContent
Sự khác nhau:

Tiêu chí	innerHTML	textContent
Định nghĩa	Lấy/đặt nội dung HTML bên trong element	Lấy/đặt nội dung text thuần
Xử lý HTML tags	Có - parse thành DOM elements	Không - hiển thị dưới dạng text
Performance	Chậm hơn (cần parse HTML)	Nhanh hơn (không parse)
Bảo mật	Dễ bị XSS	An toàn
Khi đọc	Trả về HTML string (bao gồm tags)	Trả về text thuần (bỏ qua tags)
Khi ghi	Xóa nội dung cũ, tạo DOM mới từ HTML	Xóa nội dung cũ, tạo text node mới
Ví dụ minh họa:

javascript
const div = document.createElement('div');
div.innerHTML = '<b>Hello</b> <script>alert("XSS")</script>';
// → Thẻ <b> được tạo, script có thể chạy (nguy hiểm)

const div2 = document.createElement('div');
div2.textContent = '<b>Hello</b>';
// → Hiển thị chính xác string: "<b>Hello</b>" (an toàn)
Khi nào dùng:

javascript
// Dùng textContent khi:
// 1. Chỉ hiển thị text thuần
userNameDisplay.textContent = userInput;

// 2. Cần performance cao
for (let i = 0; i < 1000; i++) {
    element.textContent += i; // Nhanh hơn innerHTML
}

// 3. Xử lý dữ liệu từ user (tránh XSS)
const comment = userInput; // có thể chứa HTML độc hại
commentBox.textContent = comment; // An toàn

// Dùng innerHTML khi:
// 1. Cần chèn cấu trúc HTML phức tạp
container.innerHTML = `
    <div class="card">
        <h3>${title}</h3>
        <p>${description}</p>
    </div>
`;

// 2. Parse HTML string thành DOM elements
const htmlString = '<span class="badge">New</span>';
element.innerHTML = htmlString;

// 3. Xóa toàn bộ children (nhanh)
element.innerHTML = ''; // Nhanh hơn while(element.firstChild) element.removeChild(...)
Giải thích lỗ hổng XSS và cách fix:

javascript
// Lỗ hổng XSS (Cross-Site Scripting)
// User nhập vào ô search: <img src=x onerror="alert('Hacked!')">
const userInput = document.querySelector("#search").value;
document.querySelector("#result").innerHTML = userInput;
// ❌ Khi render, trình duyệt sẽ tạo thẻ img và chạy onerror → alert xuất hiện

// Nguyên nhân: innerHTML cho phép chèn script trực tiếp
// Hacker có thể đánh cắp cookie, session, hoặc thực hiện hành động thay người dùng

// ✅ CÁCH FIX 1: Dùng textContent (đơn giản nhất)
document.querySelector("#result").textContent = userInput;
// Hiển thị chính xác string user nhập, không parse HTML

// ✅ CÁCH FIX 2: Sanitize HTML (nếu cần giữ lại thẻ an toàn)
function sanitizeHTML(str) {
    const temp = document.createElement('div');
    temp.textContent = str;  // Encode tất cả
    return temp.innerHTML;   // Trả về đã encode
}
document.querySelector("#result").innerHTML = sanitizeHTML(userInput);

// ✅ CÁCH FIX 3: Encode ký tự đặc biệt thủ công
function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
document.querySelector("#result").innerHTML = escapeHTML(userInput);

// ✅ CÁCH FIX 4: Dùng DOMParser + whitelist (nâng cao)
function safeHTML(str) {
    const allowedTags = ['b', 'i', 'em', 'strong'];
    const doc = new DOMParser().parseFromString(str, 'text/html');
    // Lọc chỉ giữ lại allowedTags
    // ... code lọc ...
}
Câu A3 (5đ) — Event Bubbling
Khi click vào button:

text
BUTTON
INNER
OUTER
Giải thích chi tiết cơ chế Event Bubbling:

Event flow gồm 3 phase:

Capturing phase (từ window → target) - không có listener ở đây

Target phase (tại phần tử được click)

Bubbling phase (từ target → window) - mặc định tất cả event đều bubble

Khi click button:

Event bắt đầu từ #btn (target) → chạy listener của button

Bubble lên #inner → chạy listener của inner

Bubble lên #outer → chạy listener của outer

Tiếp tục bubble lên body → html → document → window

Nếu uncomment e.stopPropagation():

text
BUTTON
Giải thích:

javascript
document.querySelector("#btn").addEventListener("click", (e) => {
    console.log("BUTTON");
    e.stopPropagation();  // ← Ngăn chặn event không bubble lên trên
});
stopPropagation() ngăn không cho event tiếp tục lan truyền lên các phần tử cha. Event vẫn chạy trên button nhưng sẽ không bao giờ đến được #inner và #outer.

So sánh stopPropagation vs stopImmediatePropagation:

javascript
// stopPropagation: chỉ ngăn bubble, các listener khác trên cùng element vẫn chạy
element.addEventListener('click', (e) => {
    e.stopPropagation();
    console.log('Listener 1');  // Vẫn chạy
});
element.addEventListener('click', () => {
    console.log('Listener 2');  // Vẫn chạy (cùng element)
});

// stopImmediatePropagation: ngăn cả bubble và các listener khác trên cùng element
element.addEventListener('click', (e) => {
    e.stopImmediatePropagation();
    console.log('Listener 1');  // Chạy
});
element.addEventListener('click', () => {
    console.log('Listener 2');  // ❌ KHÔNG chạy
});
Mở rộng - Event Delegation dựa trên bubbling:

javascript
// Thay vì bind 1000 event cho 1000 button
document.querySelector('#todoList').addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
        // Lợi dụng bubbling để xử lý ở phần tử cha
        e.target.closest('li').remove();
    }
});
PHẦN C — DEBUG & PHÂN TÍCH (15 điểm)
Câu C1 (8đ) — Debug DOM Code
Tổng hợp lỗi (9 lỗi tìm được):

STT	Dòng code lỗi	Lỗi	Cách sửa
1	document.querySelector(".count")	Thiếu element .count trong HTML	Thêm <span class="count">0</span>
2	addEventListener("onclick", ...)	Sai tên event - phải là 'click'	addEventListener("click", ...)
3	countDisplay = count;	Gán số vào biến DOM element	countDisplay.textContent = count;
4	historyList.innerHTML = null;	null không hợp lệ cho innerHTML	historyList.innerHTML = '';
5	item.remove;	Thiếu () gọi hàm	item.remove();
6	localStorage.getItem("count")	Trả về string, không phải number	count = parseInt(localStorage.getItem("count")) || 0;
7	countDisplay.textContent = count;	countDisplay có thể bị reassign ở trên	Dùng biến khác hoặc query lại
8	li.addEventListener("click", ...)	Bind riêng từng li → performance kém	Dùng Event Delegation
9	Thiếu kiểm tra localStorage data tồn tại	Nếu chưa có sẽ bị null	Kiểm tra if(localStorage.getItem("count"))
Code đã sửa hoàn chỉnh:

javascript
// App: Counter with history
// ✅ FIX 1: Đảm bảo elements tồn tại trong HTML
const countDisplay = document.querySelector(".count");
const historyList = document.getElementById("history");

let count = 0;

// ✅ FIX 2: Sửa event name từ 'onclick' → 'click'
document.querySelector("#incrementBtn").addEventListener("click", function() {
    count++;
    countDisplay.textContent = count;  // ✅ Dùng textContent thay innerHTML
    
    // Lưu history
    const li = document.createElement("li");
    li.textContent = "Count changed to " + count;
    
    // ✅ FIX 8: Dùng Event Delegation thay vì bind từng li
    // Bỏ li.addEventListener, xử lý ở parent
    
    historyList.appendChild(li);
    saveToLocalStorage();  // Thêm function lưu
});

document.querySelector("#decrementBtn").addEventListener("click", function() {  // ✅ FIX 2
    count--;
    countDisplay.textContent = count;  // ✅ FIX 3
    saveToLocalStorage();
});

document.querySelector("#resetBtn").addEventListener("click", () => {
    count = 0;
    countDisplay.textContent = count;  // ✅ FIX 3 - dùng textContent
    historyList.innerHTML = '';  // ✅ FIX 4 - dùng '' thay null
    saveToLocalStorage();
});

// ✅ FIX 8: Event Delegation cho delete history
historyList.addEventListener("click", (e) => {
    if (e.target.tagName === 'LI') {
        e.target.remove();
        saveToLocalStorage();
    }
});

document.querySelector("#clearHistory").addEventListener("click", () => {
    historyList.innerHTML = '';  // ✅ FIX 5 - cách đơn giản hơn
    saveToLocalStorage();
});

// Helper function lưu
function saveToLocalStorage() {
    localStorage.setItem("count", count);
    // Lưu mảng thay vì HTML string
    const historyItems = Array.from(historyList.children).map(li => li.textContent);
    localStorage.setItem("history", JSON.stringify(historyItems));
}

// Load từ localStorage - ✅ FIX 6 & 7 & 9
function loadFromLocalStorage() {
    const savedCount = localStorage.getItem("count");
    if (savedCount !== null) {
        count = parseInt(savedCount) || 0;  // ✅ FIX 6: Convert to number
        countDisplay.textContent = count;   // ✅ FIX 7
    }
    
    const savedHistory = localStorage.getItem("history");
    if (savedHistory) {
        const historyItems = JSON.parse(savedHistory);
        historyItems.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item;
            historyList.appendChild(li);
        });
    }
}

// Load khi trang mở
loadFromLocalStorage();

// Save trước khi rời trang
window.addEventListener("beforeunload", () => {
    saveToLocalStorage();
});
Thêm HTML cần có (nếu chưa có):

html
<div class="counter-app">
    <span class="count">0</span>
    <button id="incrementBtn">+</button>
    <button id="decrementBtn">-</button>
    <button id="resetBtn">Reset</button>
    
    <ul id="history"></ul>
    <button id="clearHistory">Clear History</button>
</div>
Câu C2 (7đ) — Performance
1. Tại sao bind event lên 1000 elements riêng lẻ là BAD PRACTICE?

Vấn đề:

javascript
// ❌ BAD PRACTICE: Bind 1000 event riêng lẻ
const items = document.querySelectorAll('.item');  // 1000 items
items.forEach(item => {
    item.addEventListener('click', () => {
        console.log('Clicked:', item.textContent);
    });
});
Lý do:

Vấn đề	Giải thích
Memory consumption	Mỗi event listener chiếm bộ nhớ riêng → 1000 listeners → nhiều RAM
Performance khi mount	Phải loop qua 1000 elements, tạo 1000 function objects → chậm
Dynamic elements	Elements thêm sau không có event → phải rebind
Hard to maintain	Khi xóa element phải nhớ removeEventListener → dễ leak memory
Event Delegation giải quyết thế nào:

javascript
// ✅ GOOD PRACTICE: Event Delegation
document.querySelector('#parentContainer').addEventListener('click', (e) => {
    const item = e.target.closest('.item');
    if (item) {
        console.log('Clicked:', item.textContent);
    }
});
Lợi ích:

Lợi ích	Giải thích
Chỉ 1 event listener	Bất kể có bao nhiêu .item, chỉ 1 listener trên parent
Auto-handle dynamic elements	Elements thêm sau vẫn hoạt động, không cần rebind
Memory efficient	Chỉ tốn bộ nhớ cho 1 listener
Cleaner code	Dễ bảo trì, dễ hiểu
Cơ chế hoạt động:

text
User click trên .item
        ↓
Event bubble lên #parentContainer
        ↓
e.target là phần tử được click
        ↓
e.target.closest('.item') tìm item gần nhất
        ↓
Xử lý nếu tìm thấy
2. Refactor code dùng DocumentFragment:

Code gốc (BAD - 1000 lần reflow):

javascript
// ❌ BAD: 1000 lần reflow
for (let i = 0; i < 1000; i++) {
    const div = document.createElement("div");
    div.textContent = `Item ${i}`;
    document.body.appendChild(div);  // Mỗi lần → reflow
}
Code đã refactor (GOOD - 1 lần reflow):

javascript
// ✅ GOOD: Chỉ 1 lần reflow
const fragment = document.createDocumentFragment();

for (let i = 0; i < 1000; i++) {
    const div = document.createElement("div");
    div.textContent = `Item ${i}`;
    fragment.appendChild(div);  // Không gây reflow
}

document.body.appendChild(fragment);  // Chỉ 1 lần reflow ở đây
Tại sao nhanh hơn?

Reflow là gì?
Reflow là quá trình trình duyệt tính toán lại vị trí và kích thước của các elements. Đây là operation rất tốn kém.

So sánh chi tiết:

1000 lần append (BAD)	DocumentFragment (GOOD)
Số lần reflow	~1000 lần	1 lần
Layout calculation	Tính lại 1000 lần	Tính lại 1 lần
Paint	Repaint 1000 lần	Repaint 1 lần
Thời gian	~50-100ms	~1-5ms
DocumentFragment hoạt động thế nào:

javascript
// DocumentFragment là container đặc biệt trong memory
// - Không phải DOM tree
// - Thay đổi bên trong không gây reflow
// - Khi append vào DOM, chỉ children được di chuyển, fragment biến mất

const fragment = document.createDocumentFragment();
console.log(fragment.parentNode);  // null - không trong DOM

// Append 1000 elements vào fragment (trong memory, không reflow)
for (let i = 0; i < 1000; i++) {
    fragment.appendChild(div);
}

// Chỉ 1 reflow khi đưa vào DOM
document.body.appendChild(fragment);
// fragment bây giờ rỗng, children đã di chuyển vào body
Các cách khác tối ưu reflow:

javascript
// Cách 2: Dùng display: none
const container = document.getElementById('container');
container.style.display = 'none';
for (let i = 0; i < 1000; i++) {
    const div = document.createElement('div');
    div.textContent = `Item ${i}`;
    container.appendChild(div);
}
container.style.display = '';  // 1 reflow

// Cách 3: Dùng innerHTML (nhanh nhưng cẩn thận XSS)
let html = '';
for (let i = 0; i < 1000; i++) {
    html += `<div>Item ${i}</div>`;
}
container.innerHTML = html;  // 1 reflow

// Cách 4: Clone template
const template = document.querySelector('#itemTemplate');
const fragment = document.createDocumentFragment();
for (let i = 0; i < 1000; i++) {
    const clone = template.content.cloneNode(true);
    clone.querySelector('.text').textContent = `Item ${i}`;
    fragment.appendChild(clone);
}
container.appendChild(fragment);
Kết luận: DocumentFragment là cách tối ưu nhất khi cần thêm nhiều elements vào DOM vì chỉ gây 1 lần reflow, giảm thiểu layout thrashing và cải thiện performance đáng kể.

