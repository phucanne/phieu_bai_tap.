# ĐÁP ÁN PHẦN A & C - ASYNC JAVASCRIPT & API INTEGRATION

**Họ tên:** [Điền họ tên của bạn]  
**MSSV:** [Điền MSSV của bạn]  
**Lớp:** [Điền lớp của bạn]  

---

## PHẦN A — KIỂM TRA ĐỌC HIỂU (15 điểm)

### Câu A1 (5đ) — Sync vs Async

#### Thứ tự output:
1 - Start
4 - End
3 - Promise
6 - Promise 2
2 - Timeout 0ms
7 - Nested timeout
5 - Timeout 100ms

text

#### Giải thích chi tiết về Event Loop:

**1. Cơ chế hoạt động:**

JavaScript là ngôn ngữ **single-threaded** nhưng có thể xử lý bất đồng bộ nhờ Event Loop. Event Loop bao gồm:

- **Call Stack:** Nơi chứa các function đang được thực thi (synchronous code)
- **Web APIs:** Các API của browser (setTimeout, DOM events, fetch...)
- **Callback Queue (Macrotask Queue):** Chứa các callback của setTimeout, setInterval, I/O
- **Microtask Queue:** Chứa các callback của Promise, queueMicrotask, MutationObserver

**2. Thứ tự ưu tiên xử lý:**
Call Stack (sync code)
↓ (khi Call Stack empty)
Microtask Queue (Promise callbacks)
↓ (khi Microtask Queue empty)
Macrotask Queue (setTimeout, setInterval)

text

**3. Phân tích từng bước:**

| Bước | Code | Hành động | Queue hiện tại |
|------|------|-----------|----------------|
| 1 | `console.log("1 - Start")` | Chạy ngay, in ra "1 - Start" | Call Stack: rỗng |
| 2 | `setTimeout(() => console.log("2..."), 0)` | Đưa callback vào Macrotask Queue | Macrotask: [cb2] |
| 3 | `Promise.resolve().then(() => console.log("3..."))` | Đưa callback vào Microtask Queue | Microtask: [cb3] |
| 4 | `console.log("4 - End")` | Chạy ngay, in ra "4 - End" | - |
| 5 | `setTimeout(() => console.log("5..."), 100)` | Đưa callback vào Macrotask Queue | Macrotask: [cb2, cb5] |
| 6 | `Promise.resolve().then(() => {...})` | Đưa callback vào Microtask Queue | Microtask: [cb3, cb6] |
| 7 | Call Stack empty → xử lý Microtask | Chạy cb3 → in "3 - Promise" | Microtask: [cb6] |
| 8 | Xử lý tiếp Microtask | Chạy cb6 → in "6 - Promise 2"<br>Trong cb6 có setTimeout → đưa cb7 vào Macrotask | Microtask: rỗng<br>Macrotask: [cb2, cb5, cb7] |
| 9 | Xử lý Macrotask (FIFO) | Chạy cb2 → in "2 - Timeout 0ms" | Macrotask: [cb5, cb7] |
| 10 | Xử lý Macrotask tiếp | Chạy cb7 → in "7 - Nested timeout" | Macrotask: [cb5] |
| 11 | Xử lý Macrotask cuối | Sau 100ms, chạy cb5 → in "5 - Timeout 100ms" | Macrotask: rỗng |

**4. Lưu ý quan trọng:**
- `setTimeout(fn, 0)` không chạy ngay lập tức mà phải chờ Call Stack và Microtask Queue empty
- Promise callbacks luôn được ưu tiên trước setTimeout callbacks
- Nested timeout vẫn tuân theo quy tắc: Microtask → Macrotask

---

### Câu A2 (5đ) — Fetch API

#### Giải thích chi tiết từng dòng code:

```javascript
async function getData() {
    try {
        const response = await fetch("https://api.example.com/data");
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Failed:", error.message);
        return null;
    }
}
1. await fetch(...) — fetch trả về gì? Tại sao cần await?
fetch() trả về: Một Promise mà khi resolve sẽ cho một Response object

Cần await vì:

fetch() là bất đồng bộ, không chặn luồng chính

await tạm dừng hàm async cho đến khi Promise resolve

Nếu không có await, response sẽ là Promise chưa resolve, không thể gọi .json() ngay

javascript
// Không có await - SAI
const response = fetch(url);  // response là Promise, không phải Response
response.json(); // ❌ Lỗi vì Promise không có method .json()

// Có await - ĐÚNG
const response = await fetch(url);  // response là Response object
response.json(); // ✅ Hợp lệ
2. response.ok — Khi nào false? Liệt kê 3 status codes tương ứng.
response.ok = false khi HTTP status code nằm trong khoảng 200-299 (thành công)

3 status codes thường gặp:

Status Code	Ý nghĩa	Ví dụ tình huống
400	Bad Request	Gửi email không đúng định dạng, thiếu trường bắt buộc
401	Unauthorized	Token hết hạn, chưa đăng nhập
404	Not Found	API endpoint sai, ID không tồn tại
403	Forbidden	Tài khoản không có quyền truy cập
500	Internal Server Error	Server bị lỗi, database crash
3. response.json() — Tại sao cần await lần nữa?
Cần await vì:

response.json() trả về một Promise

Phải chờ đọc toàn bộ stream dữ liệu và parse JSON

Quá trình này là bất đồng bộ (có thể mất thời gian với dữ liệu lớn)

javascript
// Phân tích response.json()
const jsonPromise = response.json();  // Trả về Promise
console.log(jsonPromise); // Promise {<pending>}

const data = await response.json();  // Chờ Promise resolve
console.log(data); // Object đã parse
4. try...catch — Catch những lỗi gì?
Các lỗi bắt được:

Loại lỗi	Có bắt được?	Giải thích
Network error	✅ Có	Mất mạng, DNS failed, CORS, connection refused
HTTP 404	❌ Không	fetch chỉ reject khi network error, không reject với HTTP error
HTTP 500	❌ Không	Tương tự 404, phải tự throw trong code
JSON parse error	✅ Có	Response không phải JSON hợp lệ
Ví dụ minh họa:

javascript
// Scenario 1: Network error
await fetch("https://nonexistent-domain.xyz"); 
// ✅ Catch được: "Failed to fetch"

// Scenario 2: HTTP 404
await fetch("https://api.com/user/99999");
// ❌ KHÔNG vào catch vì response.ok = false
// Cần tự throw error

// Scenario 3: Invalid JSON
const response = await fetch("https://api.com/html-page");
await response.json(); 
// ✅ Catch được: "Unexpected token < in JSON at position 0"

// Cách xử lý đầy đủ:
async function robustFetch(url) {
    try {
        const response = await fetch(url);
        
        // Kiểm tra HTTP status
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        // Kiểm tra content-type
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            throw new Error("Response không phải JSON");
        }
        
        const data = await response.json();
        return data;
        
    } catch (error) {
        if (error.message.includes("Failed to fetch")) {
            console.error("Lỗi mạng hoặc server không phản hồi");
        } else if (error.message.includes("JSON")) {
            console.error("Dữ liệu trả về không đúng định dạng");
        } else {
            console.error("Lỗi:", error.message);
        }
        return null;
    }
}
Câu A3 (5đ) — Promise States
Sơ đồ 3 trạng thái của Promise:
text
                    ┌─────────────────────────────────────┐
                    │            PENDING                   │
                    │      (Trạng thái chờ đợi)            │
                    │  - Khởi tạo ban đầu                  │
                    │  - Chưa có kết quả                   │
                    │  - Không thể chuyển đổi ngược        │
                    └───────────────┬─────────────────────┘
                                    │
                        resolve() ───┼─── reject()
                    (thành công)     │    (thất bại)
                                    │
            ┌───────────────────────┴───────────────────────┐
            │                                               │
            ▼                                               ▼
┌───────────────────────┐                   ┌───────────────────────┐
│      FULFILLED        │                   │      REJECTED         │
│   (Hoàn thành công)   │                   │   (Thất bại/Lỗi)      │
│                       │                   │                       │
│ - .then() được gọi    │                   │ - .catch() được gọi   │
│ - Có giá trị trả về   │                   │ - Có lý do lỗi        │
│ - Trạng thái cuối     │                   │ - Trạng thái cuối     │
└───────────────────────┘                   └───────────────────────┘
Quy tắc chuyển trạng thái:

Chỉ chuyển từ Pending → Fulfilled hoặc Pending → Rejected

Không thể chuyển ngược lại (one-way)

Không thể chuyển giữa Fulfilled và Rejected

Callback Hell là gì?
Định nghĩa: Hiện tượng lồng nhiều callback function vào nhau khi xử lý các tác vụ bất đồng bộ, tạo thành cấu trúc kim tự tháp (pyramid of doom), làm code khó đọc, khó maintain và dễ gây lỗi.

Đặc điểm nhận dạng:

Code bị lồng sâu > 3 cấp

Hình dạng tam giác với nhiều }) ở cuối

Khó debug khi có lỗi

Khó thay đổi luồng xử lý

Ví dụ 4 cấp callback hell:
javascript
// BÀI TOÁN: Lấy thông tin bài viết của user
// 1. Lấy user
// 2. Lấy bài viết của user
// 3. Lấy comments của bài viết đầu tiên
// 4. Lấy thông tin author của comment đầu tiên

// ❌ CALLBACK HELL (4 cấp)
function getUserData(userId) {
    getUser(userId, (error, user) => {
        if (error) {
            console.error("Lỗi lấy user:", error);
        } else {
            console.log("User:", user);
            
            getPosts(user.id, (error, posts) => {
                if (error) {
                    console.error("Lỗi lấy posts:", error);
                } else {
                    console.log(`Found ${posts.length} posts`);
                    
                    getComments(posts[0].id, (error, comments) => {
                        if (error) {
                            console.error("Lỗi lấy comments:", error);
                        } else {
                            console.log(`Found ${comments.length} comments`);
                            
                            getAuthor(comments[0].authorId, (error, author) => {
                                if (error) {
                                    console.error("Lỗi lấy author:", error);
                                } else {
                                    console.log("Author info:", author);
                                    
                                    // Có thể lồng thêm cấp 5, 6...
                                    sendNotification(author.email, (error, result) => {
                                        if (error) {
                                            console.error("Lỗi gửi mail:", error);
                                        } else {
                                            console.log("Đã gửi thông báo thành công");
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        }
    });
}

// Các hàm giả định (dùng callback style cũ)
function getUser(id, callback) {
    setTimeout(() => {
        callback(null, { id: id, name: "Nguyen Van A" });
    }, 1000);
}

function getPosts(userId, callback) {
    setTimeout(() => {
        callback(null, [{ id: 1, title: "Bài viết 1" }]);
    }, 1000);
}

function getComments(postId, callback) {
    setTimeout(() => {
        callback(null, [{ id: 1, authorId: 123, content: "Hay quá!" }]);
    }, 1000);
}

function getAuthor(authorId, callback) {
    setTimeout(() => {
        callback(null, { id: authorId, name: "Tác giả", email: "author@example.com" });
    }, 1000);
}
Vấn đề của Callback Hell:

Khó đọc: Code bị lồng sâu, khó theo dõi luồng xử lý

Khó debug: Khó xác định lỗi xảy ra ở cấp nào

Khó mở rộng: Thêm logic mới phải lồng thêm cấp

Error handling rối rắm: Mỗi cấp phải xử lý error riêng

Khó test: Khó viết unit test cho các hàm lồng nhau

Return values phức tạp: Không thể return giá trị từ callback sâu

Refactor thành async/await (Clean code):
javascript
// ✅ ASYNC/AWAIT - Clean & Maintainable
async function getUserData(userId) {
    try {
        // Cấp 1: Lấy user
        const user = await getUserPromise(userId);
        console.log("User:", user);
        
        // Cấp 2: Lấy posts
        const posts = await getPostsPromise(user.id);
        console.log(`Found ${posts.length} posts`);
        
        if (posts.length === 0) {
            throw new Error("User không có bài viết nào");
        }
        
        // Cấp 3: Lấy comments của bài viết đầu
        const comments = await getCommentsPromise(posts[0].id);
        console.log(`Found ${comments.length} comments`);
        
        if (comments.length === 0) {
            throw new Error("Bài viết chưa có comment");
        }
        
        // Cấp 4: Lấy author info
        const author = await getAuthorPromise(comments[0].authorId);
        console.log("Author info:", author);
        
        // Cấp 5: Gửi notification (nếu cần)
        await sendNotificationPromise(author.email);
        console.log("Đã gửi thông báo thành công");
        
        return {
            user,
            posts,
            comments,
            author
        };
        
    } catch (error) {
        // Xử lý lỗi tập trung
        console.error("Lỗi trong quá trình xử lý:", error.message);
        
        // Phân loại lỗi
        if (error.message.includes("user")) {
            // Xử lý lỗi liên quan user
        } else if (error.message.includes("posts")) {
            // Xử lý lỗi liên quan posts
        }
        
        return null;
    }
}

// Convert callback-style functions sang Promise
function getUserPromise(id) {
    return new Promise((resolve, reject) => {
        getUser(id, (error, data) => {
            if (error) reject(error);
            else resolve(data);
        });
    });
}

// Hoặc dùng util.promisify trong Node.js
// const { promisify } = require('util');
// const getUserPromise = promisify(getUser);
Ưu điểm của async/await:

Code phẳng, dễ đọc: Không bị lồng sâu

Error handling tập trung: Một try-catch bao hết

Dễ debug: Stack trace rõ ràng

Dễ mở rộng: Thêm logic mới không phá vỡ cấu trúc

Return value tự nhiên: Có thể return giá trị bình thường

So sánh trực quan:

javascript
// Callback Hell
getUser(1, (err, user) => {
    getPosts(user.id, (err, posts) => {
        getComments(posts[0].id, (err, comments) => {
            getAuthor(comments[0].authorId, (err, author) => {
                // Done
            });
        });
    });
});

// Promise Chain (cải thiện hơn nhưng vẫn rối)
getUser(1)
    .then(user => getPosts(user.id))
    .then(posts => getComments(posts[0].id))
    .then(comments => getAuthor(comments[0].authorId))
    .then(author => console.log(author))
    .catch(error => console.error(error));

// Async/Await (tối ưu nhất)
async function getUserInfo() {
    try {
        const user = await getUser(1);
        const posts = await getPosts(user.id);
        const comments = await getComments(posts[0].id);
        const author = await getAuthor(comments[0].authorId);
        console.log(author);
    } catch (error) {
        console.error(error);
    }
}
PHẦN C — PHÂN TÍCH (20 điểm)
Câu C1 (10đ) — Error Handling Strategy cho E-Commerce App
Chiến lược tổng thể xử lý lỗi cho E-Commerce:
javascript
// ========== 1. NETWORK ERRORS ==========
/**
 * Xử lý mất mạng giữa chừng
 * Strategy: Queue + Retry + Offline Mode
 */
class NetworkErrorManager {
    constructor() {
        this.pendingRequests = [];
        this.isOnline = navigator.onLine;
        this.setupListeners();
        this.restorePendingRequests();
    }
    
    setupListeners() {
        // Lắng nghe sự kiện online/offline
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.showNotification('Đã kết nối lại mạng!', 'success');
            this.processPendingRequests();
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.showNotification('Mất kết nối mạng. Đang lưu thao tác...', 'warning');
        });
    }
    
    async executeWithNetworkCheck(request) {
        if (!this.isOnline) {
            // Lưu request vào queue
            this.queueRequest(request);
            throw new Error('OFFLINE_MODE');
        }
        
        try {
            const result = await request();
            return result;
        } catch (error) {
            if (error.message === 'Failed to fetch') {
                this.queueRequest(request);
                throw new Error('NETWORK_ERROR');
            }
            throw error;
        }
    }
    
    queueRequest(request) {
        this.pendingRequests.push({
            id: Date.now(),
            request,
            timestamp: new Date(),
            retryCount: 0
        });
        
        // Lưu vào localStorage để phục hồi sau
        localStorage.setItem('pendingRequests', JSON.stringify(
            this.pendingRequests.map(rq => ({
                id: rq.id,
                timestamp: rq.timestamp,
                retryCount: rq.retryCount
            }))
        ));
        
        this.showBanner('Bạn đang offline! Các thao tác sẽ được lưu và thực hiện khi có mạng.');
    }
    
    async processPendingRequests() {
        if (!this.isOnline) return;
        
        const requests = [...this.pendingRequests];
        this.pendingRequests = [];
        
        for (const req of requests) {
            try {
                await req.request();
                this.showNotification(`Đã đồng bộ thành công thao tác từ lúc offline`, 'success');
            } catch (error) {
                console.error('Failed to process pending request:', error);
                if (req.retryCount < 3) {
                    req.retryCount++;
                    this.pendingRequests.push(req);
                }
            }
        }
        
        localStorage.removeItem('pendingRequests');
    }
    
    restorePendingRequests() {
        const saved = localStorage.getItem('pendingRequests');
        if (saved && this.isOnline) {
            this.processPendingRequests();
        }
    }
    
    showNotification(message, type) {
        // Hiển thị toast notification
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
    
    showBanner(message) {
        // Hiển thị banner ở đầu trang
        const banner = document.getElementById('offline-banner') || this.createBanner();
        banner.textContent = message;
        banner.style.display = 'block';
    }
    
    createBanner() {
        const banner = document.createElement('div');
        banner.id = 'offline-banner';
        banner.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: #ff9800;
            color: white;
            text-align: center;
            padding: 10px;
            z-index: 9999;
            display: none;
        `;
        document.body.appendChild(banner);
        return banner;
    }
}

// ========== 2. API ERRORS HANDLING ==========
/**
 * Xử lý chi tiết các HTTP status codes
 */
class APIErrorHandler {
    static async handle(response) {
        const status = response.status;
        
        switch(status) {
            case 400: // Bad Request
                const errorData = await response.json();
                return {
                    userMessage: `Dữ liệu không hợp lệ: ${errorData.message || 'Vui lòng kiểm tra lại thông tin'}`,
                    shouldRetry: false,
                    logLevel: 'warning'
                };
                
            case 401: // Unauthorized
                return {
                    userMessage: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
                    shouldRetry: false,
                    action: 'REDIRECT_LOGIN',
                    logLevel: 'error'
                };
                
            case 403: // Forbidden
                return {
                    userMessage: 'Bạn không có quyền thực hiện thao tác này.',
                    shouldRetry: false,
                    logLevel: 'error'
                };
                
            case 404: // Not Found
                return {
                    userMessage: 'Không tìm thấy dữ liệu yêu cầu.',
                    shouldRetry: false,
                    logLevel: 'info'
                };
                
            case 429: // Too Many Requests
                const retryAfter = response.headers.get('Retry-After') || 5;
                return {
                    userMessage: `Quá nhiều yêu cầu. Vui lòng thử lại sau ${retryAfter} giây.`,
                    shouldRetry: true,
                    retryDelay: retryAfter * 1000,
                    logLevel: 'warning'
                };
                
            case 500: // Internal Server Error
            case 502: // Bad Gateway
            case 503: // Service Unavailable
            case 504: // Gateway Timeout
                return {
                    userMessage: 'Hệ thống đang gặp sự cố. Đội ngũ kỹ thuật đang xử lý.',
                    shouldRetry: true,
                    retryDelay: 3000,
                    logLevel: 'error'
                };
                
            default:
                return {
                    userMessage: `Lỗi không xác định (Mã ${status}). Vui lòng thử lại sau.`,
                    shouldRetry: false,
                    logLevel: 'error'
                };
        }
    }
}

// ========== 3. TIMEOUT HANDLING ==========
/**
 * Fetch với timeout
 */
function fetchWithTimeout(url, options = {}, timeout = 10000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    return fetch(url, {
        ...options,
        signal: controller.signal
    })
    .then(response => {
        clearTimeout(timeoutId);
        return response;
    })
    .catch(error => {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error(`REQUEST_TIMEOUT: ${url} không phản hồi sau ${timeout}ms`);
        }
        throw error;
    });
}

// ========== 4. RETRY LOGIC ==========
/**
 * Fetch với cơ chế thử lại thông minh
 */
async function fetchWithRetry(url, options = {}, maxRetries = 3) {
    let lastError;
    let retryCount = 0;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`📡 Attempt ${attempt}/${maxRetries} for ${url}`);
            
            // Exponential backoff: 1s, 2s, 4s
            const delay = Math.pow(2, attempt - 1) * 1000;
            
            const response = await fetchWithTimeout(url, options, 10000);
            
            // Nếu response OK, trả về
            if (response.ok) {
                console.log(`✅ Request successful on attempt ${attempt}`);
                return response;
            }
            
            // Xử lý status code
            const errorInfo = await APIErrorHandler.handle(response);
            
            if (errorInfo.shouldRetry && attempt < maxRetries) {
                console.log(`⚠️ Retryable error: ${errorInfo.userMessage}. Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
            }
            
            // Không thể retry hoặc hết số lần
            throw new Error(errorInfo.userMessage);
            
        } catch (error) {
            lastError = error;
            retryCount = attempt;
            
            // Nếu là lỗi network và còn có thể retry
            if (error.message === 'Failed to fetch' && attempt < maxRetries) {
                const delay = Math.pow(2, attempt - 1) * 1000;
                console.log(`🌐 Network error, retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
            }
            
            // Nếu là timeout và còn có thể retry
            if (error.message.includes('REQUEST_TIMEOUT') && attempt < maxRetries) {
                const delay = Math.pow(2, attempt - 1) * 1000;
                console.log(`⏱️ Timeout, retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
            }
            
            // Không thể xử lý
            if (attempt === maxRetries) {
                console.error(`❌ Failed after ${maxRetries} attempts:`, error.message);
                throw error;
            }
        }
    }
    
    throw lastError;
}

// ========== 5. E-COMMERCE SPECIFIC HANDLER ==========
/**
 * Handler chính cho E-Commerce App
 */
class ECommerceAPI {
    constructor() {
        this.baseURL = 'https://api.ecommerce.com/v1';
        this.networkManager = new NetworkErrorManager();
        this.retryConfig = {
            maxRetries: 3,
            retryableStatuses: [408, 425, 429, 500, 502, 503, 504]
        };
    }
    
    async request(endpoint, options = {}) {
        const url = this.baseURL + endpoint;
        
        return this.networkManager.executeWithNetworkCheck(async () => {
            try {
                // Thêm auth token
                const token = localStorage.getItem('accessToken');
                const headers = {
                    'Content-Type': 'application/json',
                    ...(token && { 'Authorization': `Bearer ${token}` }),
                    ...options.headers
                };
                
                const response = await fetchWithRetry(url, {
                    ...options,
                    headers
                }, this.retryConfig.maxRetries);
                
                // Parse response
                const data = await response.json();
                
                // Log successful request
                this.logRequest(endpoint, 'success', data);
                
                return data;
                
            } catch (error) {
                // Log error
                this.logRequest(endpoint, 'error', error);
                
                // Handle specific error types
                if (error.message === 'OFFLINE_MODE') {
                    // Lưu vào offline queue
                    this.saveForLater(endpoint, options);
                    throw new Error('Bạn đang offline. Thao tác sẽ được thực hiện khi có mạng.');
                }
                
                if (error.message === 'REDIRECT_LOGIN') {
                    // Chuyển hướng đến login
                    window.location.href = '/login.html';
                    throw error;
                }
                
                // Show user-friendly message
                this.showErrorToUser(error.message);
                
                throw error;
            }
        });
    }
    
    saveForLater(endpoint, options) {
        const offlineActions = JSON.parse(localStorage.getItem('offlineActions') || '[]');
        offlineActions.push({
            endpoint,
            options,
            timestamp: Date.now()
        });
        localStorage.setItem('offlineActions', JSON.stringify(offlineActions));
    }
    
    logRequest(endpoint, status, data) {
        // Gửi log lên server hoặc console
        console.log(`[${new Date().toISOString()}] ${endpoint} - ${status}`, data);
    }
    
    showErrorToUser(message) {
        // Hiển thị error dialog thân thiện
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-dialog';
        errorDiv.innerHTML = `
            <div class="error-content">
                <span class="error-icon">⚠️</span>
                <p>${message}</p>
                <button onclick="this.parentElement.parentElement.remove()">Đóng</button>
            </div>
        `;
        document.body.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 5000);
    }
    
    // Các method cụ thể cho E-Commerce
    async getProducts() {
        return this.request('/products');
    }
    
    async addToCart(productId, quantity) {
        return this.request('/cart/items', {
            method: 'POST',
            body: JSON.stringify({ productId, quantity })
        });
    }
    
    async checkout(orderData) {
        return this.request('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    }
}

// ========== 6. SAMPLE IMPLEMENTATION ==========
// Sử dụng trong component React/Vanilla JS

class ProductList {
    constructor() {
        this.api = new ECommerceAPI();
        this.products = [];
    }
    
    async loadProducts() {
        // Hiển thị skeleton loading
        this.showSkeletonLoader();
        
        try {
            const products = await this.api.getProducts();
            this.products = products;
            this.renderProducts();
            this.hideSkeletonLoader();
        } catch (error) {
            this.hideSkeletonLoader();
            
            // Hiển thị nút retry nếu là lỗi có thể retry
            if (error.message.includes('mạng') || error.message.includes('timeout')) {
                this.showRetryButton();
            } else {
                this.showErrorMessage(error.message);
            }
        }
    }
    
    showSkeletonLoader() {
        // Hiển thị skeleton
    }
    
    hideSkeletonLoader() {
        // Ẩn skeleton
    }
    
    showRetryButton() {
        const retryBtn = document.createElement('button');
        retryBtn.textContent = 'Thử lại';
        retryBtn.onclick = () => this.loadProducts();
        document.getElementById('products').appendChild(retryBtn);
    }
    
    showErrorMessage(message) {
        document.getElementById('error-message').textContent = message;
    }
}

// Global error boundary
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);
    // Hiển thị fallback UI
    showGlobalError('Có lỗi xảy ra. Vui lòng tải lại trang.');
});

function showGlobalError(message) {
    const modal = document.createElement('div');
    modal.className = 'global-error-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>⚠️ Lỗi hệ thống</h3>
            <p>${message}</p>
            <button onclick="location.reload()">Tải lại trang</button>
        </div>
    `;
    document.body.appendChild(modal);
}
Tổng kết chiến lược:
Loại lỗi	Cách xử lý	UX Action
Mất mạng	Queue + Retry + Sync	Hiển thị banner offline, tự động retry khi có mạng
Timeout	Retry với exponential backoff	Hiển thị loading kéo dài, cho phép cancel
401 Unauthorized	Clear token + redirect login	Lưu redirect URL, tự động login lại
429 Rate Limit	Delay + retry sau X giây	Hiển thị countdown, không cho spam
500 Server Error	Retry tối đa 3 lần	Hiển thị message thân thiện, nút retry
404 Not Found	Không retry, log lỗi	Hiển thị 404 page hoặc fallback data
Câu C2 (10đ) — Promise.all vs Promise.allSettled vs Promise.race
Bảng so sánh chi tiết:
Method	Khi nào resolve?	Khi nào reject?	Use case thực tế
.all()	Tất cả promises đều thành công	Chỉ cần 1 promise reject (fail-fast)	Dashboard cần tất cả API thành công mới hiển thị
.allSettled()	Luôn resolve sau khi tất cả promises hoàn thành (dù thành công hay thất bại)	Không bao giờ reject	Dashboard có thể hiển thị partial data, không muốn 1 API lỗi làm hỏng toàn bộ
.race()	Resolve ngay khi promise đầu tiên hoàn thành (thành công hoặc thất bại)	Reject nếu promise đầu tiên reject	Timeout, load ảnh từ nhiều CDN, lấy kết quả nhanh nhất
.any()	Resolve khi có promise đầu tiên thành công	Reject nếu TẤT CẢ promises đều reject	Fallback APIs, lấy data từ server phụ nếu server chính lỗi
Ví dụ thực tế cho mỗi method:
1. Promise.all() - Dashboard cần tất cả data

javascript
// Scenario: User Profile Dashboard
// Cần tất cả data từ 3 APIs để render hoàn chỉnh
// Nếu thiếu 1 data, không thể hiển thị dashboard

async function loadFullDashboard() {
    showLoadingSpinner();
    
    try {
        // Chỉ khi CẢ 3 API đều thành công mới render
        const [userProfile, userOrders, userWishlist] = await Promise.all([
            fetch('/api/user/profile').then(r => r.json()),
            fetch('/api/user/orders').then(r => r.json()),
            fetch('/api/user/wishlist').then(r => r.json())
        ]);
        
        // Render dashboard hoàn chỉnh
        renderUserInfo(userProfile);
        renderOrderHistory(userOrders);
        renderWishlist(userWishlist);
        
        hideLoadingSpinner();
        
    } catch (error) {
        // Nếu BẤT KỲ API nào lỗi, hiển thị error page
        hideLoadingSpinner();
        showErrorPage('Không thể tải dashboard. Vui lòng thử lại sau.');
        
        // Log lỗi để debug
        console.error('Dashboard loading failed:', error);
    }
}

// Ví dụ khác: Upload nhiều files
async function uploadMultipleFiles(files) {
    const uploadPromises = files.map(file => uploadFile(file));
    
    try {
        // Tất cả files phải upload thành công
        const results = await Promise.all(uploadPromises);
        console.log('All files uploaded successfully:', results);
        showSuccessMessage(`Đã upload thành công ${results.length} files`);
    } catch (error) {
        // Chỉ cần 1 file upload lỗi là dừng tất cả
        showErrorMessage('Upload thất bại. Vui lòng kiểm tra lại files.');
    }
}
2. Promise.allSettled() - Dashboard chấp nhận partial data

javascript
// Scenario: News Feed với nhiều widgets
// Mỗi widget độc lập, 1 widget lỗi không ảnh hưởng widget khác

async function loadNewsDashboard() {
    showGlobalLoading();
    
    const apis = [
        { name: 'weather', url: '/api/weather' },
        { name: 'stock', url: '/api/stock' },
        { name: 'news', url: '/api/news' },
        { name: 'social', url: '/api/social' }
    ];
    
    const results = await Promise.allSettled(
        apis.map(api => fetch(api.url).then(r => r.json()))
    );
    
    results.forEach((result, index) => {
        const widgetName = apis[index].name;
        const widgetContainer = document.getElementById(`widget-${widgetName}`);
        
        if (result.status === 'fulfilled') {
            // Widget thành công - render data
            renderWidget(widgetName, result.value, widgetContainer);
            widgetContainer.classList.remove('error');
        } else {
            // Widget thất bại - hiển thị fallback
            widgetContainer.innerHTML = `
                <div class="widget-error">
                    ⚠️ Không thể tải dữ liệu ${widgetName}
                    <button onclick="retryWidget('${widgetName}')">Thử lại</button>
                </div>
            `;
            widgetContainer.classList.add('error');
        }
    });
    
    hideGlobalLoading();
    
    // Thống kê số widget thành công
    const successCount = results.filter(r => r.status === 'fulfilled').length;
    console.log(`Loaded ${successCount}/${apis.length} widgets`);
}

// Ví dụ khác: Sync dữ liệu từ nhiều nguồn
async function syncUserData(userId) {
    const sources = [
        syncFromPrimaryDB(userId),
        syncFromBackupDB(userId),
        syncFromCache(userId)
    ];
    
    const results = await Promise.allSettled(sources);
    
    // Lấy data từ nguồn thành công đầu tiên
    const successfulData = results
        .filter(r => r.status === 'fulfilled')
        .map(r => r.value);
    
    if (successfulData.length === 0) {
        throw new Error('All data sources failed');
    }
    
    // Merge data từ nhiều nguồn
    return mergeData(successfulData);
}
3. Promise.race() - Tìm kết quả nhanh nhất

javascript
// Scenario 1: Load ảnh từ nhiều CDN
function loadImageFromFastestCDN(imagePath) {
    const cdns = [
        `https://cdn1.cloudflare.com/${imagePath}`,
        `https://cdn2.amazonaws.com/${imagePath}`,
        `https://cdn3.fastly.net/${imagePath}`
    ];
    
    const imagePromises = cdns.map(url => 
        new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(url);
            img.onerror = () => reject(new Error(`Failed to load from ${url}`));
            img.src = url;
        })
    );
    
    // Trả về CDN nào load nhanh nhất
    return Promise.race(imagePromises);
}

// Usage
loadImageFromFastestCDN('product/123.jpg')
    .then(fastestCDN => {
        console.log(`Loaded from: ${fastestCDN}`);
        document.getElementById('product-image').src = fastestCDN;
    })
    .catch(error => {
        console.error('All CDNs failed:', error);
        showPlaceholderImage();
    });

// Scenario 2: Timeout cho API call
function fetchWithTimeout(url, timeout = 5000) {
    const fetchPromise = fetch(url).then(r => r.json());
    const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), timeout)
    );
    
    return Promise.race([fetchPromise, timeoutPromise]);
}

// Scenario 3: AI Model với nhiều providers
async function getAIResponse(userQuery) {
    const aiProviders = [
        callOpenAI(userQuery),
        callGoogleAI(userQuery),
        callClaudeAI(userQuery)
    ];
    
    try {
        // Lấy response từ provider nhanh nhất
        const fastestResponse = await Promise.race(aiProviders);
        console.log('Got response from fastest AI provider');
        return fastestResponse;
    } catch (error) {
        console.error('All AI providers failed or timed out');
        return getDefaultResponse();
    }
}
4. Promise.any() - Fallback servers

javascript
// Scenario 1: Multiple API endpoints (primary + backup)
async function fetchUserData(userId) {
    const endpoints = [
        `https://primary-api.com/users/${userId}`,
        `https://backup-api.com/users/${userId}`,
        `https://fallback-api.com/users/${userId}`
    ];
    
    const fetchPromises = endpoints.map(endpoint =>
        fetch(endpoint)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
    );
    
    try {
        // Chỉ cần 1 endpoint thành công là được
        const userData = await Promise.any(fetchPromises);
        console.log('Successfully fetched user data');
        return userData;
        
    } catch (error) {
        // Tất cả endpoints đều thất bại
        console.error('All API endpoints failed:', error.errors);
        throw new Error('Service temporarily unavailable');
    }
}

// Scenario 2: Search multiple sources
async function searchProduct(query) {
    const searchEngines = [
        searchInDB(query),
        searchInElasticsearch(query),
        searchInCache(query),
        searchInExternalAPI(query)
    ];
    
    try {
        // Lấy kết quả từ bất kỳ nguồn nào có data
        const results = await Promise.any(searchEngines);
        console.log('Found results from one of the search sources');
        return results;
        
    } catch (error) {
        console.log('No search source returned results');
        return [];
    }
}

// Scenario 3: Load configuration from multiple sources
async function loadAppConfig() {
    const configSources = [
        fetch('/config/local.json').then(r => r.json()),
        fetch('/config/development.json').then(r => r.json()),
        fetch('/config/production.json').then(r => r.json())
    ];
    
    try {
        // Dùng config từ nguồn nào có sẵn đầu tiên
        const config = await Promise.any(configSources);
        console.log('Config loaded successfully');
        applyConfig(config);
        
    } catch (error) {
        // Không có config nào
        console.error('Failed to load config from all sources');
        useDefaultConfig();
    }
}
Tổng kết chiến lược chọn method:
javascript
// Decision Tree cho việc chọn Promise method

function choosePromiseMethod(scenario) {
    const requirements = {
        needAllData: true,      // Có cần tất cả data không?
        canHandlePartial: false, // Có xử lý được data không đầy đủ?
        needFastest: false,      // Cần kết quả nhanh nhất?
        needFallback: false      // Cần fallback khi lỗi?
    };
    
    if (requirements.needAllData && !requirements.canHandlePartial) {
        return 'Promise.all()';  // Fail-fast, cần tất cả
    }
    
    if (requirements.canHandlePartial) {
        return 'Promise.allSettled()';  // Chấp nhận partial data
    }
    
    if (requirements.needFastest) {
        return 'Promise.race()';  // Cần kết quả nhanh nhất
    }
    
    if (requirements.needFallback) {
        return 'Promise.any()';   // Fallback servers
    }
}

// Best Practices
const bestPractices = {
    // ✅ DO: Xử lý lỗi cho từng method
    do1: () => {
        Promise.all([p1, p2]).catch(error => handleError(error));
        Promise.allSettled([p1, p2]).then(results => handleResults(results));
        Promise.race([p1, p2]).catch(error => handleTimeout(error));
        Promise.any([p1, p2]).catch(error => handleAllFailed(error));
    },
    
    // ❌ DON'T: Không xử lý lỗi
    dont1: () => {
        Promise.all([p1, p2]); // Có thể crash app
    },
    
    // ✅ DO: Log chi tiết khi dùng race/any
    do2: async () => {
        const startTime = Date.now();
        const result = await Promise.race([slowAPI, fastAPI]);
        console.log(`Got result in ${Date.now() - startTime}ms`);
    }
};
📊 TỔNG KẾT PHẦN A & C
Câu hỏi	Kiến thức trọng tâm	Điểm
A1	Event Loop, Microtask/Macrotask Queue	5đ
A2	Fetch API, Response object, Error handling	5đ
A3	Promise states, Callback Hell → Async/Await	5đ
C1	Error handling strategy, Retry, Timeout, Offline	10đ
C2	Promise methods comparison, Real-world scenarios	10đ
Tổng điểm phần A + C: 35 điểm

Ngày hoàn thành: [Điền ngày]

Tài liệu tham khảo: MDN Web Docs, JavaScript.info, Node.js Documentation

text

Đây là file `answers.md` chi tiết cho phần A và C. Bạn cần điền thông tin cá nhân (Họ tên, MSSV, Lớp) vào chỗ trống ở đầu file.
