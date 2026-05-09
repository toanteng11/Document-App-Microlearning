# 📚 Tài Liệu BA — Microlearning App

> **Bộ hồ sơ phân tích nghiệp vụ (Business Analysis)** cho hệ thống Microlearning Platform.  
> Mọi tài liệu được soạn theo vai trò **Business Analyst (BA)**.  
> **Phiên bản:** 1.0 | **Ngày:** 09/05/2026 | **Tác giả:** Business Analyst

---

## 🎯 Tổng Quan Dự Án

| Thông Tin | Chi Tiết |
|-----------|---------|
| **Tên hệ thống** | Microlearning App |
| **Loại hệ thống** | Nền tảng học tập vi mô (EdTech) |
| **Công nghệ** | React + Node.js + GraphQL + MongoDB |
| **Phạm vi** | Web App (MVP) |
| **3 Vai trò** | Admin · Instructor · Learner |
| **3 Loại nội dung** | Video · Flashcard · Article |
| **Cấu trúc học** | Course → Section → Lesson |

---

## 🗺️ Sơ Đồ Tổng Quan Tài Liệu

```
📁 docs/
│
├── 📋 PHÂN TÍCH & BỐI CẢNH
│   ├── README.md                    ← Bạn đang ở đây
│   └── Problem-context.md           ← Bối cảnh bài toán
│
├── 🗄️ THIẾT KẾ DỮ LIỆU
│   ├── Collection-Schema-Design.md  ← 10 Collection MongoDB
│   └── Document-Schema-Diagram.md   ← ER Diagram (Mermaid)
│
├── 📐 PHÂN TÍCH NGHIỆP VỤ
│   ├── Business-Rules.md            ← 80 Business Rules
│   ├── Functional-Requirements.md   ← 61 FR (FR-001...FR-061)
│   └── Non-Functional-Requirements.md ← 48 NFR
│
├── 👥 NGƯỜI DÙNG & LUỒNG
│   ├── User-Journey.md              ← Hành trình 3 Actor
│   ├── User-Flow.md                 ← 9 Flow Diagram (Mermaid)
│   └── Use-Case-Diagram.md          ← ~37 Use Case (Mermaid)
│
├── 🖥️ GIAO DIỆN
│   ├── Screen-List.md               ← 37 màn hình theo Actor
│   └── Wireframe-Notes.md           ← Bố cục 10 màn hình chính
│
├── 🔄 SƠ ĐỒ HỆ THỐNG
│   ├── State-Diagram.md             ← Vòng đời 5 entity
│   └── Sequence-Diagram.md          ← 8 Sequence Diagram
│
├── 📡 API
│   └── Api-Groups.md                ← 68 API theo 11 nhóm
│
└── 📖 THAM KHẢO & KIỂM THỬ
    ├── Glossary.md                  ← ~50 Thuật ngữ
    └── Test-Cases.md                ← 34 Test Cases
```

---

## 📂 Danh Mục Tài Liệu Chi Tiết

### 📋 Nhóm 1: Phân Tích & Bối Cảnh

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 1 | [Problem-context.md](./Problem-context.md) | Bối cảnh bài toán, phạm vi đồ án, lý do chọn stack công nghệ | 6 phần |

---

### 🗄️ Nhóm 2: Thiết Kế Dữ Liệu

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 2 | [Collection-Schema-Design.md](./Collection-Schema-Design.md) | 10 Collection MongoDB với đầy đủ thuộc tính, kiểu dữ liệu, Business Rules | 10 collections |
| 3 | [Document-Schema-Diagram.md](./Document-Schema-Diagram.md) | ER Diagram Mermaid thể hiện quan hệ giữa các collection | 16 quan hệ |

---

### 📐 Nhóm 3: Phân Tích Nghiệp Vụ

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 4 | [Business-Rules.md](./Business-Rules.md) | Toàn bộ ràng buộc nghiệp vụ theo 10 nhóm + Ma trận quyền hạn | 80 BR |
| 5 | [Functional-Requirements.md](./Functional-Requirements.md) | Đặc tả chức năng chi tiết theo mã FR-001 → FR-061 | 61 FR |
| 6 | [Non-Functional-Requirements.md](./Non-Functional-Requirements.md) | Yêu cầu phi chức năng: hiệu năng, bảo mật, scalability, tuân thủ | 48 NFR |

---

### 👥 Nhóm 4: Người Dùng & Luồng

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 7 | [User-Journey.md](./User-Journey.md) | Hành trình đầy đủ của 3 Actor: Learner, Instructor, Admin | 3 journeys |
| 8 | [User-Flow.md](./User-Flow.md) | Sơ đồ luồng hoạt động Mermaid cho 9 nghiệp vụ chính | 9 flows |
| 9 | [Use-Case-Diagram.md](./Use-Case-Diagram.md) | Use Case UML theo 7 module + bảng tổng hợp theo Actor | ~37 UC |

---

### 🖥️ Nhóm 5: Giao Diện

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 10 | [Screen-List.md](./Screen-List.md) | Danh sách toàn bộ màn hình với mục đích và Actor truy cập | 37 màn hình |
| 11 | [Wireframe-Notes.md](./Wireframe-Notes.md) | Bố cục ASCII wireframe của 10 màn hình quan trọng nhất | 10 wireframes |

---

### 🔄 Nhóm 6: Sơ Đồ Hệ Thống

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 12 | [State-Diagram.md](./State-Diagram.md) | Vòng đời trạng thái của Course, Enrollment, Ticket, User, Lesson | 5 diagrams |
| 13 | [Sequence-Diagram.md](./Sequence-Diagram.md) | Sơ đồ tuần tự cho 8 nghiệp vụ phức tạp (Mermaid) | 8 diagrams |

---

### 📡 Nhóm 7: API

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 14 | [Api-Groups.md](./Api-Groups.md) | 68 API phân theo 11 nhóm module + Ma trận quyền truy cập | 68 APIs |

---

### 📖 Nhóm 8: Tham Khảo & Kiểm Thử

| # | Tài Liệu | Mô Tả Ngắn | Số Lượng |
|---|---------|-----------|---------|
| 15 | [Glossary.md](./Glossary.md) | Bảng thuật ngữ ~50 từ chuyên môn với định nghĩa và ví dụ | ~50 thuật ngữ |
| 16 | [Test-Cases.md](./Test-Cases.md) | 34 test cases nghiệp vụ quan trọng theo 8 nhóm | 34 TC |

---

## 📊 Thống Kê Tổng Hợp Bộ Hồ Sơ

| Hạng Mục | Số Lượng |
|---------|---------|
| 📄 Tổng tài liệu | **16 files** |
| 🗄️ Collection MongoDB | 10 |
| 📋 Business Rules | 80 |
| ✅ Functional Requirements | 61 |
| ⚙️ Non-Functional Requirements | 48 |
| 🎯 Use Cases | ~37 |
| 🖥️ Màn hình | 37 |
| 📡 API Endpoints | 68 |
| 🔄 Sequence Diagrams | 8 |
| 🧪 Test Cases | 34 |
| 📖 Thuật ngữ | ~50 |

---

## 🗺️ Hướng Đọc Tài Liệu

Tùy theo mục đích, đọc theo thứ tự sau:

### 👶 Người mới tìm hiểu dự án
```
Problem-context.md → User-Journey.md → Screen-List.md
```

### 🔧 Kỹ sư Backend / Database
```
Collection-Schema-Design.md → Document-Schema-Diagram.md
→ Business-Rules.md → Api-Groups.md → Sequence-Diagram.md
```

### 🎨 Kỹ sư Frontend / UI
```
Screen-List.md → Wireframe-Notes.md → User-Flow.md
→ Functional-Requirements.md → Api-Groups.md
```

### 🧪 Tester / QA
```
Functional-Requirements.md → Business-Rules.md
→ State-Diagram.md → Test-Cases.md
```

### 📋 Business Analyst / Product Manager
```
Problem-context.md → Use-Case-Diagram.md → Business-Rules.md
→ Functional-Requirements.md → Non-Functional-Requirements.md
```

---

## ✅ Checklist Hoàn Thiện Bộ Tài Liệu

- [x] Problem Context — Bối cảnh bài toán
- [x] Collection Schema Design — Thiết kế CSDL
- [x] ER Diagram — Sơ đồ quan hệ dữ liệu
- [x] Business Rules — Ràng buộc nghiệp vụ
- [x] Functional Requirements — Yêu cầu chức năng
- [x] Non-Functional Requirements — Yêu cầu phi chức năng
- [x] User Journey — Hành trình người dùng
- [x] User Flow — Luồng hoạt động
- [x] Use Case Diagram — Sơ đồ ca sử dụng
- [x] Screen List — Danh sách màn hình
- [x] Wireframe Notes — Bố cục giao diện
- [x] State Diagram — Sơ đồ trạng thái
- [x] Sequence Diagram — Sơ đồ tuần tự
- [x] API Groups — Nhóm API
- [x] Glossary — Bảng thuật ngữ
- [x] Test Cases — Trường hợp kiểm thử

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày hoàn thành: 09/05/2026*
