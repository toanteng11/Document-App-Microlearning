# 🔄 User Flow — Microlearning App

> **Mục đích:** Mô tả luồng hoạt động của từng Actor bằng sơ đồ Mermaid flowchart.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026

---

## 🔐 Flow 1: Xác Thực — Đăng Nhập / Đăng Ký

```mermaid
flowchart TD
    A([🌐 Người dùng truy cập]) --> B{Đã có tài khoản?}

    B -- Có --> C[Trang Đăng Nhập\nSCR-AUTH-01]
    B -- Chưa --> D[Trang Đăng Ký\nSCR-AUTH-02]

    C --> E[Nhập Email + Mật khẩu]
    E --> F{Thông tin hợp lệ?}
    F -- Sai --> G[Hiển thị lỗi] --> E
    F -- Đúng --> H{Tài khoản active?}
    H -- Không --> I[Thông báo tài khoản bị khóa]
    H -- Có --> J{Xác định Role}

    D --> K[Nhập Họ tên, Email, Mật khẩu]
    K --> L{Email đã tồn tại?}
    L -- Có --> M[Thông báo email đã dùng] --> K
    L -- Không --> N[Tạo tài khoản\nrole = learner]
    N --> J

    J -- admin --> O([🛡️ Dashboard Admin])
    J -- instructor --> P([👨‍🏫 Dashboard Instructor])
    J -- learner --> Q([🎓 Dashboard Learner])
```

---

## 🎓 Flow 2: Learner — Tìm & Đăng Ký Khóa Học

```mermaid
flowchart TD
    A([🎓 Learner đã đăng nhập]) --> B[Trang Chủ / Tìm Kiếm\nSCR-CMN-01 / SCR-CMN-02]

    B --> C[Xem danh sách khóa học]
    C --> D[Click vào khóa học yêu thích]
    D --> E[Trang Chi Tiết Khóa Học\nSCR-CMN-03]

    E --> F{Muốn xem thử?}
    F -- Có --> G[Xem bài học Free Preview\nSCR-LRN-03/04/05]
    G --> H{Quyết định đăng ký?}
    H -- Không --> B
    F -- Có --> H

    H -- Có --> I{Đã enrolled chưa?}
    I -- Rồi --> J[Thông báo đã đăng ký] --> K
    I -- Chưa --> L{Khóa học miễn phí?}

    L -- Có --> M[Đăng ký ngay\nTạo Enrollment]
    L -- Không --> N[Chuyển tới trang thanh toán]
    N --> O{Thanh toán thành công?}
    O -- Không --> P[Thông báo lỗi] --> E
    O -- Có --> M

    M --> Q[Nhận thông báo đăng ký thành công]
    Q --> K([🎓 Vào học khóa học])
```

---

## 📖 Flow 3: Learner — Học Bài Học

```mermaid
flowchart TD
    A([🎓 Learner vào khóa học]) --> B[Dashboard Learner\nSCR-LRN-01]

    B --> C[Chọn khóa học đang học\nSCR-LRN-02]
    C --> D[Xem Tiến Độ Khóa Học\nSCR-LRN-06]
    D --> E[Chọn bài học tiếp theo]

    E --> F{Loại bài học?}

    F -- Video --> G[Trình Học Video\nSCR-LRN-03]
    G --> G1[Xem video]
    G1 --> G2{Xem đủ 80%?}
    G2 -- Chưa --> G1
    G2 -- Rồi --> H[Nút Đánh Dấu Hoàn Thành xuất hiện]

    F -- Flashcard --> I[Trình Học Flashcard\nSCR-LRN-04]
    I --> I1[Lật thẻ xem câu trả lời]
    I1 --> I2[Điều hướng qua lại các thẻ]
    I2 --> H

    F -- Article --> J[Trình Đọc Article\nSCR-LRN-05]
    J --> J1[Đọc nội dung bài viết]
    J1 --> H

    H --> K[Learner nhấn Hoàn thành]
    K --> L[Cập nhật lesson_progress\nis_completed = true]
    L --> M[Tính lại progress_percent]
    M --> N{progress_percent = 100?}

    N -- Chưa --> O[Chuyển sang bài tiếp theo] --> E
    N -- Rồi --> P[🏆 Hoàn thành khóa học!\nEnrollment status = completed]
    P --> Q[Gửi thông báo chúc mừng]
```

---

## 💬 Flow 4: Learner — Nhắn Tin Với Instructor

```mermaid
flowchart TD
    A([🎓 Learner gặp vấn đề]) --> B[Vào Hộp Thư Nhắn Tin\nSCR-LRN-07]

    B --> C{Đã enrolled khóa học không?}
    C -- Chưa --> D[Không có Instructor để nhắn tin]
    C -- Rồi --> E[Chọn Instructor của khóa học]

    E --> F[Soạn tin nhắn]
    F --> G{Nội dung hợp lệ?}
    G -- Trống --> H[Thông báo lỗi] --> F
    G -- Hợp lệ --> I[Gửi tin nhắn\nTạo Message record]

    I --> J[Instructor nhận thông báo\nNotification mới]
    J --> K{Instructor phản hồi?}
    K -- Có --> L[Learner nhận thông báo có tin nhắn mới]
    L --> M[Learner đọc và xem phản hồi]
    K -- Chưa --> N[Chờ phản hồi]
```

---

## 🎫 Flow 5: Learner — Gửi Support Ticket

```mermaid
flowchart TD
    A([🎓 Learner cần hỗ trợ]) --> B[Tạo Support Ticket\nSCR-LRN-08]

    B --> C[Nhập tiêu đề, mô tả, danh mục]
    C --> D{Thông tin đầy đủ?}
    D -- Thiếu --> E[Thông báo lỗi validation] --> C
    D -- Đủ --> F[Tạo Ticket\nstatus=open, priority=medium]

    F --> G[Admin nhận thông báo ticket mới]
    G --> H[Admin xem và gán người xử lý\nstatus = in_progress]
    H --> I[Learner nhận thông báo ticket đang xử lý]

    I --> J[Admin giải quyết xong]
    J --> K[status = resolved\nresolved_at được ghi lại]
    K --> L[Learner nhận thông báo đã giải quyết]
    L --> M[Xem lịch sử ticket\nSCR-LRN-09]
```

---

## 👨‍🏫 Flow 6: Instructor — Tạo & Publish Khóa Học

```mermaid
flowchart TD
    A([👨‍🏫 Instructor đăng nhập]) --> B[Dashboard Instructor\nSCR-INS-01]

    B --> C[Nhấn Tạo khóa học mới\nSCR-INS-03]
    C --> D[Nhập thông tin: tiêu đề, mô tả,\ndanh mục, trình độ, giá, ảnh bìa]
    D --> E{Thông tin hợp lệ?}
    E -- Thiếu --> F[Hiển thị lỗi] --> D
    E -- Hợp lệ --> G[Lưu Course\nstatus = draft]

    G --> H[Tạo Sections\nSCR-INS-05]
    H --> I[Thêm ít nhất 1 Section]
    I --> J[Tạo Lessons trong Section]

    J --> K{Loại bài học?}
    K -- Video --> L[Upload Video\nSCR-INS-06]
    K -- Flashcard --> M[Tạo thẻ Hỏi-Đáp\nSCR-INS-07]
    K -- Article --> N[Soạn nội dung\nSCR-INS-08]

    L & M & N --> O{Thêm bài học khác?}
    O -- Có --> J
    O -- Không --> P[Xem Preview khóa học]

    P --> Q{Nội dung ổn chưa?}
    Q -- Chỉnh sửa --> R[Sửa Section hoặc Lesson\nSCR-INS-04/05] --> P
    Q -- Ổn --> S[Nhấn Publish]

    S --> T{Đủ điều kiện publish?\nCó ít nhất 1 Section + 1 Lesson}
    T -- Chưa đủ --> U[Thông báo thiếu nội dung] --> J
    T -- Đủ --> V[Course status = published]
    V --> W[Khóa học xuất hiện công khai]
    W --> X([✅ Learner có thể tìm và đăng ký])
```

---

## 📊 Flow 7: Instructor — Quản Lý Sau Khi Publish

```mermaid
flowchart TD
    A([👨‍🏫 Instructor xem Dashboard]) --> B{Chọn tác vụ}

    B -- Xem thống kê --> C[Trang Thống Kê Khóa Học\nSCR-INS-09]
    C --> C1[Xem số Learner đăng ký]
    C --> C2[Xem tỷ lệ hoàn thành]
    C --> C3[Xem bài học có drop-off cao]
    C3 --> C4[Cập nhật nội dung bài học đó]

    B -- Xem tin nhắn --> D[Hộp Thư Nhắn Tin\nSCR-INS-10]
    D --> D1[Chọn cuộc hội thoại với Learner]
    D1 --> D2[Đọc câu hỏi]
    D2 --> D3[Soạn và gửi phản hồi]
    D3 --> D4[Learner nhận thông báo]

    B -- Cập nhật nội dung --> E[Quản Lý Nội Dung\nSCR-INS-05]
    E --> E1{Thao tác}
    E1 -- Thêm bài học --> E2[Tạo Lesson mới]
    E1 -- Sửa bài học --> E3[Chỉnh sửa nội dung]
    E1 -- Xóa bài học --> E4{Xác nhận xóa?}
    E4 -- Có --> E5[Xóa Lesson + lesson_progress]
    E4 -- Không --> E1
```

---

## 🛡️ Flow 8: Admin — Quản Lý Người Dùng

```mermaid
flowchart TD
    A([🛡️ Admin đăng nhập]) --> B[Dashboard Admin\nSCR-ADM-01]

    B --> C[Quản Lý Người Dùng\nSCR-ADM-02]
    C --> D[Tìm kiếm hoặc lọc người dùng]
    D --> E[Xem Chi Tiết User\nSCR-ADM-03]

    E --> F{Chọn tác vụ}

    F -- Nâng role --> G{User hiện tại là Learner?}
    G -- Có --> H[Gán role Instructor]
    H --> I[Ghi Audit Log]
    I --> J[Gửi email thông báo cho User]
    G -- Không --> K[Không thể thao tác này]

    F -- Khóa tài khoản --> L{Xác nhận khóa?}
    L -- Có --> M[is_active = false]
    M --> N[Ghi Audit Log]
    N --> O[User không thể đăng nhập]
    L -- Không --> E

    F -- Mở khóa tài khoản --> P[is_active = true]
    P --> Q[Ghi Audit Log]
```

---

## 🛡️ Flow 9: Admin — Kiểm Duyệt & Xử Lý Ticket

```mermaid
flowchart TD
    A([🛡️ Admin vào Dashboard]) --> B{Chọn tác vụ}

    B -- Kiểm duyệt khóa học --> C[Quản Lý Khóa Học\nSCR-ADM-04]
    C --> D[Chọn khóa học cần xem]
    D --> E[Chi Tiết Khóa Học\nSCR-ADM-05]
    E --> F{Nội dung có vi phạm?}
    F -- Không --> G[Giữ nguyên trạng thái]
    F -- Có --> H[Archive khóa học\nstatus = archived]
    H --> I[Ghi Audit Log]
    I --> J[Thông báo cho Instructor]

    B -- Xử lý ticket --> K[Quản Lý Ticket\nSCR-ADM-06]
    K --> L[Lọc ticket: open + high priority]
    L --> M[Chọn ticket cần xử lý\nSCR-ADM-07]
    M --> N[Đọc nội dung vấn đề]
    N --> O[Gán assigned_to\nstatus = in_progress]
    O --> P[Xử lý vấn đề]
    P --> Q{Giải quyết xong?}
    Q -- Chưa --> P
    Q -- Rồi --> R[status = resolved\nresolved_at = now]
    R --> S[Thông báo cho người dùng]

    B -- Xem Audit Log --> T[Audit Log\nSCR-ADM-08]
    T --> U[Lọc theo actor / action / thời gian]
    U --> V[Xem chi tiết hành động]
```

---

## 📋 Tổng Hợp Các Flow

| STT | Tên Flow | Actor | Màn Hình Liên Quan |
|-----|---------|-------|--------------------|
| 1 | Đăng Nhập / Đăng Ký | 🌐 Public | SCR-AUTH-01/02/03/04 |
| 2 | Tìm & Đăng Ký Khóa Học | 🎓 Learner | SCR-CMN-01/02/03 |
| 3 | Học Bài Học | 🎓 Learner | SCR-LRN-01/02/03/04/05/06 |
| 4 | Nhắn Tin Với Instructor | 🎓 Learner | SCR-LRN-07 |
| 5 | Gửi Support Ticket | 🎓 Learner | SCR-LRN-08/09 |
| 6 | Tạo & Publish Khóa Học | 👨‍🏫 Instructor | SCR-INS-01/03/04/05/06/07/08 |
| 7 | Quản Lý Sau Publish | 👨‍🏫 Instructor | SCR-INS-09/10/05 |
| 8 | Quản Lý Người Dùng | 🛡️ Admin | SCR-ADM-01/02/03 |
| 9 | Kiểm Duyệt & Xử Lý Ticket | 🛡️ Admin | SCR-ADM-04/05/06/07/08 |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
