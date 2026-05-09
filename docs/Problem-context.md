# 📚 Toàn Cảnh Bài Toán: Hệ Thống Microlearning App

> **Mục đích folder này:** Mô tả bối cảnh **TỔNG QUÁT** của bài toán xây dựng nền tảng học tập vi mô (Microlearning), để hiểu rõ vị trí và giá trị của đồ án trong bức tranh lớn hơn của ngành EdTech.

---

## 📌 Quan Hệ Giữa Toàn Cảnh và Đồ Án

```
┌─────────────────────────────────────────────────────────────────┐
│  TOÀN CẢNH: Hệ thống E-Learning / EdTech TOÀN DIỆN             │
│  - Đa nền tảng: Web, Mobile, Desktop                           │
│  - Đa mô hình: MOOC, LMS doanh nghiệp, học cá nhân hóa        │
│  - Áp dụng cho: Trường học, Doanh nghiệp, Cá nhân             │
│  - Tích hợp: AI, Gamification, Social Learning                 │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PHẠM VI ĐỒ ÁN (Module cốt lõi):                        │  │
│  │  Nền Tảng Microlearning dành cho Giảng Viên & Học Viên   │  │
│  │  - Học theo khóa học ngắn, chia nhỏ theo bài học         │  │
│  │  - 3 loại nội dung: Video, Flashcard, Bài viết           │  │
│  │  - 3 đối tượng: Admin, Instructor, Learner               │  │
│  │  - Nền tảng: Web App (React + Node.js + GraphQL)         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 1. Toàn Cảnh Bài Toán

### 1.1. Định Nghĩa

**Microlearning** (Học tập vi mô) là phương pháp học tập hiện đại, trong đó nội dung được chia nhỏ thành các đơn vị học tập ngắn gọn, tập trung vào một kỹ năng hoặc chủ đề cụ thể, có thể hoàn thành trong 3–10 phút.

Trong bối cảnh giáo dục 4.0, đây là xu hướng tất yếu khi:
- Thời gian chú ý của người học ngày càng ngắn lại (trung bình 8 giây theo Microsoft Research)
- Nhu cầu học mọi lúc, mọi nơi (mobile-first learning) tăng cao
- Doanh nghiệp cần đào tạo nhanh, đo lường được hiệu quả rõ ràng

### 1.2. Bức Tranh Toàn Cảnh Ngành EdTech

Thị trường EdTech toàn cầu được chia thành nhiều phân khúc lớn:

#### 🎓 Phân Khúc 1: MOOC & Online Course Platforms
- Coursera, Udemy, edX, Skillshare
- Đặc trưng: Khóa học dài, có chứng chỉ, học phí cao
- Đối tượng: Sinh viên, người đi làm muốn nâng cao kỹ năng

#### 🏢 Phân Khúc 2: Enterprise LMS (Learning Management System)
- SAP SuccessFactors, Cornerstone, Moodle
- Đặc trưng: Quản lý đào tạo nội bộ doanh nghiệp, báo cáo tuân thủ
- Đối tượng: Phòng HR, nhân viên công ty

#### 📱 Phân Khúc 3: Microlearning & Mobile Learning
- Duolingo, Quizlet, Mimo, Blinkist
- Đặc trưng: Bài học ngắn, gamification, học theo thói quen hàng ngày  
- Đối tượng: Mọi đối tượng, tập trung vào tự học cá nhân hóa

#### 🤖 Phân Khúc 4: AI-Powered Adaptive Learning
- Khan Academy (AI Tutor), Khanmigo, Coursera (AI Coach)
- Đặc trưng: Cá nhân hóa lộ trình học dựa trên AI
- Đối tượng: Tương lai của EdTech

> **→ Đồ án này thuộc Phân Khúc 3:** Nền tảng Microlearning, kết hợp yếu tố từ Phân Khúc 1 (instructor-led courses) và Phân Khúc 3 (bài học ngắn, đa dạng nội dung).

→ Chi tiết đầy đủ: Xem `edtech_landscape.md`

---

### 1.3. Các Module Của Một Hệ Thống Microlearning Toàn Diện

Một nền tảng Microlearning đầy đủ bao gồm 8 nhóm chức năng:

| Nhóm | Tên Module | Mô Tả |
|------|-----------|--------|
| **M1** | **Quản lý Nội dung** ✅ | Tạo/sửa/xóa khóa học, chương, bài học (VIDEO, FLASHCARD, ARTICLE) |
| **M2** | **Quản lý Người dùng** ✅ | Admin, Instructor, Learner — RBAC phân quyền rõ ràng |
| **M3** | **Học tập & Tiến độ** ✅ | Enrollment, theo dõi hoàn thành bài học, chứng chỉ |
| **M4** | **Đánh giá & Kiểm tra** ⚙️ | Quiz, bài tập, điểm số, phản hồi tức thì |
| **M5** | **Thanh toán & Đăng ký** ⚙️ | Khóa học miễn phí / trả phí, Stripe/VNPay |
| **M6** | **Tương tác & Cộng đồng** ⚙️ | Bình luận, Q&A, Messaging giữa học viên - giảng viên |
| **M7** | **Báo cáo & Phân tích** ⚙️ | Dashboard, thống kê học tập, doanh thu instructor |
| **M8** | **Hỗ trợ & Vận hành** ✅ | Support Ticket, thông báo, audit log |

> **✅ = Đồ án triển khai | ⚙️ = Nằm ngoài phạm vi đồ án (planned for future)**

→ Chi tiết đầy đủ: Xem `system_modules_catalog.md`

---

### 1.4. Khung Pháp Lý & Tiêu Chuẩn Kỹ Thuật

Hệ thống phải tuân thủ các tiêu chuẩn và quy định sau:

| Tiêu Chuẩn | Loại | Phạm vi áp dụng |
|-----------|------|----------------|
| **WCAG 2.1 AA** | Accessibility | Giao diện người dùng |
| **GDPR / Nghị định 13/2023/NĐ-CP** | Bảo vệ dữ liệu | Dữ liệu cá nhân học viên |
| **JWT + OAuth 2.0** | Xác thực | Phân quyền, bảo mật API |
| **SCORM / xAPI (Tin Can)** | Chuẩn E-Learning | Trao đổi dữ liệu học tập |
| **GraphQL Best Practices** | API | Thiết kế API hiệu quả |
| **REST (file upload)** | API | Upload video, tài liệu |

→ Chi tiết pháp lý & kỹ thuật: Xem `legal_technical_framework.md`

---

### 1.5. Stakeholders Toàn Hệ Thống

#### 🏛️ Cấp Vận Hành Nền Tảng:
- **Platform Admin** — Quản lý toàn bộ hệ thống, phê duyệt, báo cáo
- **Content Moderator** — Kiểm duyệt nội dung khóa học
- **Support Staff** — Xử lý ticket hỗ trợ người dùng

#### 👨‍🏫 Cấp Tạo Nội Dung:
- **Instructor (Giảng Viên)** — Tạo và quản lý khóa học của mình
- **Co-instructor** — Hỗ trợ giảng viên chính (planned)
- **Content Creator** — Chuyên viên sản xuất nội dung học liệu

#### 👨‍🎓 Cấp Học Tập:
- **Learner (Học Viên)** — Đăng ký, học và theo dõi tiến độ
- **Corporate Learner** — Học viên được doanh nghiệp mua license (planned)
- **Free User** — Người dùng xem nội dung miễn phí/preview

#### 🔌 Hệ Thống Bên Ngoài:
- **Payment Gateway** — Xử lý thanh toán (Stripe, VNPay)
- **Cloud Storage** — Lưu trữ video, tài liệu (AWS S3, Cloudinary)
- **Email Service** — Gửi thông báo (SendGrid, Mailgun)
- **Analytics** — Theo dõi hành vi người dùng (Google Analytics, Mixpanel)

→ Chi tiết stakeholders: Xem `stakeholders_full.md`

---

## 2. Vấn Đề Thực Tế (Problem Statement)

### 2.1. Tình Trạng Hiện Tại

#### ❌ Về phía Người Học (Learner):
- Nội dung học quá dài, khó duy trì tập trung (drop-off rate MOOC > 90%)
- Không có lộ trình học phù hợp với từng cá nhân
- Khó theo dõi tiến độ học tập của bản thân
- Thiếu tương tác trực tiếp với giảng viên khi gặp vướng mắc
- Nội dung học cứng nhắc, không đa dạng định dạng

#### ❌ Về phía Giảng Viên (Instructor):
- Không có công cụ tạo nội dung trực quan, dễ dùng
- Khó quản lý học viên và theo dõi tiến độ của họ
- Thiếu số liệu để cải thiện chất lượng khóa học
- Rào cản kỹ thuật cao khi muốn chia sẻ kiến thức online

#### ❌ Về phía Vận Hành:
- Quản lý nội dung thủ công, không có hệ thống kiểm duyệt
- Không có dashboard tổng quan về hoạt động học tập
- Khó scale khi số lượng người dùng tăng nhanh
- Thiếu cơ chế hỗ trợ người dùng có hệ thống

### 2.2. Nhu Cầu Từ Các Bên

| Bên Liên Quan | Nhu Cầu Chính |
|--------------|---------------|
| **Người học** | Học nhanh, dễ tiêu hóa, trên mọi thiết bị, theo dõi được tiến độ |
| **Giảng viên** | Công cụ tạo nội dung đơn giản, có số liệu học viên |
| **Admin** | Kiểm soát toàn hệ thống, báo cáo tổng quan |
| **Doanh nghiệp** | Đào tạo nhân viên nhanh, đo lường được KPI học tập |

---

## 3. Giải Pháp Lý Tưởng (Toàn Diện)

### 3.1. Tầm Nhìn

> *"Nền tảng Microlearning thông minh, nơi bất kỳ ai cũng có thể học và dạy — mọi lúc, mọi nơi — thông qua những bài học ngắn gọn, súc tích, được cá nhân hóa bởi AI."*

### 3.2. Chức Năng Lý Tưởng

```
┌──────────────────────────────────────────────────────────┐
│              MICROLEARNING PLATFORM (Full Vision)        │
├──────────────────────────────────────────────────────────┤
│  🎯 AI-Powered Learning Path (lộ trình cá nhân hóa)     │
│  📹 Đa dạng content: Video, Flashcard, Article, Quiz    │
│  🏆 Gamification: Điểm, Huy hiệu, Bảng xếp hạng        │
│  🤝 Social Learning: Cộng đồng, Q&A, Peer Review        │
│  📊 Analytics: Báo cáo học tập chi tiết cho mọi bên    │
│  💳 Marketplace: Mua bán khóa học, revenue sharing      │
│  📱 Mobile App: iOS & Android native                    │
│  🌐 Đa ngôn ngữ: Việt – Anh và mở rộng                 │
│  🔔 Smart Notification: Nhắc học theo lịch cá nhân     │
│  🤖 AI Tutor: Trả lời câu hỏi tự động 24/7             │
└──────────────────────────────────────────────────────────┘
```

### 3.3. Quy Mô Lý Tưởng

| Chỉ Số | Mục Tiêu Dài Hạn |
|--------|-----------------|
| Người dùng hoạt động | ~1,000,000 (học viên toàn quốc) |
| Giảng viên | ~10,000 |
| Khóa học | ~50,000 |
| Dữ liệu học tập | Hàng triệu lượt hoàn thành bài học/ngày |
| Nền tảng | Web + iOS + Android |

---

## 4. Thách Thức Triển Khai Toàn Diện

### 4.1. Kỹ Thuật
- ⚠️ Xử lý video quy mô lớn → cần CDN, transcoding pipeline
- ⚠️ Real-time features (chat, notification) → WebSocket, message queue
- ⚠️ Đảm bảo hiệu năng với hàng triệu người dùng đồng thời
- ⚠️ Tích hợp AI/ML cho cá nhân hóa lộ trình học

### 4.2. Nội Dung & Chất Lượng
- ⚠️ Kiểm duyệt nội dung ở quy mô lớn
- ⚠️ Đảm bảo chất lượng sư phạm của từng bài học
- ⚠️ Bản quyền nội dung (Copyright, DMCA)

### 4.3. Kinh Doanh
- ⚠️ Thu hút giảng viên chất lượng lên nền tảng
- ⚠️ Cạnh tranh với Udemy, Coursera đã có thương hiệu lớn
- ⚠️ Tìm mô hình doanh thu bền vững (freemium vs subscription)

### 4.4. Con Người
- ⚠️ Thay đổi thói quen học tập truyền thống
- ⚠️ Duy trì động lực học viên (retention & engagement)
- ⚠️ Hỗ trợ giảng viên không rành kỹ thuật số

---

## 5. 🎯 Vị Trí Của Đồ Án Này

### 5.1. Phạm Vi Đồ Án

Đồ án tập trung xây dựng **lõi cốt lõi** (MVP) của nền tảng:

| Tiêu Chí | Phạm Vi Đồ Án |
|----------|--------------|
| **Loại nội dung** | Video, Flashcard, Article |
| **Cấu trúc khóa học** | Course → Section → Lesson |
| **Vai trò người dùng** | Admin, Instructor, Learner |
| **Tính năng học tập** | Enrollment, Progress tracking, Free preview |
| **Giao tiếp** | Messaging (Learner ↔ Instructor), Support Ticket |
| **Nền tảng** | Web App (React frontend + Node.js/GraphQL backend) |
| **Cơ sở dữ liệu** | MongoDB (NoSQL, linh hoạt với nội dung đa dạng) |

### 5.2. Lý Do Chọn Phạm Vi Này

#### 1. Giải quyết vấn đề cốt lõi:
- Bài học ngắn (Microlearning) là xu hướng số 1 của EdTech hiện tại
- Tổ chức nội dung theo Course → Section → Lesson đã được chứng minh qua Udemy, Coursera
- Đây là mô hình nền tảng có thể scale và mở rộng

#### 2. Stack công nghệ phù hợp thực tế:
- **GraphQL** → linh hoạt query, phù hợp ứng dụng phức tạp nhiều entity
- **MongoDB** → schema-flexible, lý tưởng cho nội dung đa dạng (video/flashcard/article)
- **React** → component-based, UI phong phú, hệ sinh thái lớn
- **Node.js** → non-blocking I/O, xử lý concurrent users tốt

#### 3. Phù hợp quy mô đồ án:
- Đủ phức tạp để thể hiện năng lực BA và kỹ thuật
- Có thể hoàn thiện trong thời gian học kỳ
- Có proof-of-concept rõ ràng, demo được ngay

#### 4. Có thể mở rộng sau:
- Module Quiz/Assessment có thể thêm vào Lesson sau
- AI Recommendation có thể tích hợp sau khi có dữ liệu người dùng
- Mobile App (React Native) có thể tái sử dụng GraphQL API

### 5.3. Giá Trị Đóng Góp

Dù là MVP, đồ án vẫn mang lại giá trị thực tế:

| Đối Tượng | Giá Trị Mang Lại |
|-----------|----------------|
| ✅ **Học viên** | Tìm kiếm, đăng ký và học khóa học có hệ thống, theo dõi tiến độ |
| ✅ **Giảng viên** | Công cụ tạo và quản lý khóa học chuyên nghiệp |
| ✅ **Admin** | Dashboard quản lý, kiểm soát nội dung, xử lý yêu cầu hỗ trợ |
| ✅ **Nhà phát triển** | Kiến trúc sạch, tài liệu rõ ràng, dễ mở rộng |

---

## 6. Kết Luận

**Toàn cảnh bài toán (folder này) giúp:**
- ✅ Hiểu bối cảnh ngành EdTech và xu hướng Microlearning
- ✅ Nhận thức được vị trí của đồ án trong hệ sinh thái lớn hơn
- ✅ Thiết kế với tư duy scalable và extensible ngay từ đầu

**Đồ án thực tế (folder 01-08) sẽ:**
- ✅ Tập trung phân tích, thiết kế và hiện thực hóa phần lõi
- ✅ Hoàn thiện với chất lượng tài liệu BA chuyên nghiệp
- ✅ Là proof-of-concept có thể phát triển thành sản phẩm thực

---

## 📚 Các Tài Liệu Chi Tiết Trong Folder Này

| File | Mô Tả |
|------|-------|
| `edtech_landscape.md` | Phân tích toàn cảnh thị trường EdTech, so sánh các nền tảng |
| `system_modules_catalog.md` | Danh mục đầy đủ 8 module của hệ thống Microlearning hoàn chỉnh |
| `stakeholders_full.md` | Tất cả các bên liên quan và nhu cầu của từng bên |
| `legal_technical_framework.md` | Khung pháp lý, tiêu chuẩn kỹ thuật áp dụng |
| `problem_context.md` | Phân tích sâu vấn đề và giải pháp lý tưởng |

> **📌 Lưu ý:** Folder này cung cấp **context**, không phải **requirements** cho đồ án.  
> Requirements chi tiết và đặc tả chức năng nằm ở **folder 01-08**.

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 08/05/2026*
