# 🖼️ Wireframe Notes — Microlearning App

> **Mục đích:** Mô tả bố cục giao diện các màn hình chính bằng ASCII wireframe và chú thích chi tiết.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026 | **Tác giả:** Business Analyst

---

## 📌 Quy Ước Ký Hiệu ASCII

```
┌─────┐  = Vùng/Block giao diện
│     │  = Nội dung bên trong
[BTN]    = Nút bấm (Button)
(input)  = Ô nhập liệu
▶        = Icon play video
☰        = Menu / hamburger
🔔       = Icon thông báo
```

---

## 🔐 WF-01: Trang Đăng Nhập (`SCR-AUTH-01`)

```
┌─────────────────────────────────────────────┐
│              MICROLEARNING APP               │
│                   [Logo]                     │
├─────────────────────────────────────────────┤
│                                             │
│         Chào mừng trở lại! 👋              │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  📧  Email                          │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  🔒  Mật khẩu                  [👁]│   │
│  └─────────────────────────────────────┘   │
│                                             │
│              [Quên mật khẩu?]               │
│                                             │
│       ┌─────────────────────────┐           │
│       │       ĐĂNG NHẬP         │           │
│       └─────────────────────────┘           │
│                                             │
│    Chưa có tài khoản? [Đăng ký ngay]       │
└─────────────────────────────────────────────┘
```

**Ghi Chú Bố Cục:**
- Logo căn giữa, phía trên
- Form căn giữa trang, chiều rộng 400px (desktop)
- Icon mắt 👁 để toggle hiện/ẩn mật khẩu
- Nút ĐĂNG NHẬP: màu chủ đạo, full-width trong form
- Link "Quên mật khẩu" căn phải, màu secondary
- Link đăng ký căn giữa phía dưới

---

## 🏠 WF-02: Trang Chủ (`SCR-CMN-01`)

```
┌──────────────────────────────────────────────────────────┐
│  [Logo]   [Trang chủ] [Khóa học] [Về chúng tôi]  [🔔][👤]│  ← Navbar
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │     🎓 HỌC THEO CÁCH CỦA BẠN                      │  │
│  │     Microlearning — Ngắn gọn, Hiệu quả, Mọi nơi  │  │  ← Hero Banner
│  │                                                    │  │
│  │    [Khám phá khóa học]    [Bắt đầu miễn phí]      │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  📚 Khóa Học Nổi Bật                          [Xem tất] │  ← Section title
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │ [Ảnh bìa]│ │ [Ảnh bìa]│ │ [Ảnh bìa]│ │ [Ảnh bìa]│  │  ← Course Cards
│  │ Tên KH   │ │ Tên KH   │ │ Tên KH   │ │ Tên KH   │  │
│  │ Giảng viên│ │ Giảng viên│ │ Giảng viên│ │ Giảng viên│  │
│  │ ⭐⭐⭐⭐  │ │ ⭐⭐⭐⭐  │ │ ⭐⭐⭐⭐  │ │ ⭐⭐⭐⭐  │  │
│  │ Miễn phí │ │ 299.000đ │ │ 199.000đ │ │ Miễn phí │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                                                          │
│  🏷️ Danh Mục Phổ Biến                                   │
│  [Lập trình] [Thiết kế] [Kinh doanh] [Marketing] [Data] │  ← Category tags
│                                                          │
│  📊 Con Số Ấn Tượng                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ 500+     │  │ 50+      │  │ 10,000+  │               │
│  │ Khóa học │  │ GV       │  │ Học viên │               │
│  └──────────┘  └──────────┘  └──────────┘               │
├──────────────────────────────────────────────────────────┤
│  [Footer: Links | Contact | Social]                      │
└──────────────────────────────────────────────────────────┘
```

**Ghi Chú Bố Cục:**
- Navbar cố định (sticky) khi scroll
- Hero Banner: full-width, gradient background, text trắng
- Course Cards: Grid 4 cột (desktop), 2 cột (tablet), 1 cột (mobile)
- Category Tags: Horizontal scroll trên mobile

---

## 🔍 WF-03: Trang Tìm Kiếm Khóa Học (`SCR-CMN-02`)

```
┌──────────────────────────────────────────────────────────┐
│  [Navbar]                                                │
├──────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────┐  [🔍 Tìm]   │
│  │  🔍  Tìm kiếm khóa học...             │             │
│  └────────────────────────────────────────┘             │
├────────────────┬─────────────────────────────────────────┤
│  BỘ LỌC       │  Kết quả: 24 khóa học       [Lưới][DS] │
│                │                                         │
│  Danh mục     │  ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  ○ Lập trình  │  │[Ảnh bìa] │ │[Ảnh bìa] │ │[Ảnh bìa] ││
│  ○ Thiết kế   │  │ Tên KH   │ │ Tên KH   │ │ Tên KH   ││
│  ● Marketing  │  │ Giảng viên│ │ Giảng viên│ │ Giảng viên││
│               │  │ Beginner │ │ Advanced │ │ Inter.   ││
│  Trình độ     │  │ Miễn phí │ │ 299.000đ │ │ 199.000đ ││
│  ○ Beginner   │  └──────────┘ └──────────┘ └──────────┘│
│  ● Intermediate│                                         │
│  ○ Advanced   │  ┌──────────┐ ┌──────────┐ ┌──────────┐│
│               │  │[Ảnh bìa] │ │[Ảnh bìa] │ │[Ảnh bìa] ││
│  Giá          │  │   ...    │ │   ...    │ │   ...    ││
│  ○ Miễn phí   │  └──────────┘ └──────────┘ └──────────┘│
│  ○ Có phí     │                                         │
│  ○ Tất cả     │  ← [1] [2] [3] ... [10] →  (Pagination)│
│               │                                         │
│  [Áp dụng]   │                                         │
└────────────────┴─────────────────────────────────────────┘
```

**Ghi Chú Bố Cục:**
- Layout 2 cột: Bộ lọc (sidebar 240px) + Kết quả (flex-grow)
- Trên mobile: Bộ lọc ẩn, hiện khi nhấn icon filter
- Toggle Lưới/Danh sách ở góc phải

---

## 📄 WF-04: Chi Tiết Khóa Học (`SCR-CMN-03`)

```
┌──────────────────────────────────────────────────────────┐
│  [Navbar]                                                │
├─────────────────────────────┬────────────────────────────┤
│                             │  ┌──────────────────────┐ │
│  [Ảnh bìa khóa học - 16:9] │  │    [Ảnh bìa nhỏ]    │ │
│                             │  │                      │ │
│  Tên Khóa Học               │  │  💰 299.000đ        │ │
│  ⭐⭐⭐⭐⭐ (4.8) · 1,234   │  │                      │ │
│  Giảng viên: Nguyễn Văn A  │  │  [ĐĂNG KÝ HỌC NGAY] │ │
│  Cập nhật: 05/2026          │  │                      │ │
│  Beginner · 5 giờ · 24 bài  │  │  ✓ Học mọi lúc      │ │
│                             │  │  ✓ Truy cập mãi mãi │ │
│  Mô Tả Khóa Học             │  │  ✓ Chứng chỉ        │ │
│  ┌─────────────────────┐   │  └──────────────────────┘ │
│  │ Lorem ipsum mô tả  │   │                            │
│  │ khóa học...        │   │                            │
│  │ [Xem thêm...]      │   │                            │
│  └─────────────────────┘   │                            │
│                             │                            │
│  Nội Dung Khóa Học          │                            │
│  ┌─────────────────────┐   │                            │
│  │ ▶ Chương 1: Giới thiệu  │                            │
│  │   📹 Bài 1 - FREE   5:00│                            │
│  │   🃏 Bài 2          3:00│                            │
│  │ ▶ Chương 2: Nâng cao   │                            │
│  │   📹 Bài 3         10:00│                            │
│  └─────────────────────┘   │                            │
│                             │                            │
│  Thông Tin Giảng Viên       │                            │
│  [Avatar] Nguyễn Văn A      │                            │
│  Bio giảng viên...          │                            │
└─────────────────────────────┴────────────────────────────┘
```

**Ghi Chú Bố Cục:**
- Layout 2 cột: Nội dung chính (70%) + Sidebar đăng ký (30%)
- Sidebar cố định khi scroll (sticky)
- Trên mobile: Sidebar chuyển xuống dưới nội dung
- Bài học FREE hiển thị badge "Miễn phí" và có thể click xem ngay

---

## 🎓 WF-05: Dashboard Học Viên (`SCR-LRN-01`)

```
┌──────────────────────────────────────────────────────────┐
│  [Logo]              Xin chào, Minh! 👋      [🔔][👤]   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  📊 Tổng Quan Của Tôi                                    │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐         │
│  │  3         │  │  1         │  │  12        │         │
│  │  Đang học  │  │  Hoàn thành│  │  Bài đã học│         │
│  └────────────┘  └────────────┘  └────────────┘         │
│                                                          │
│  📚 Tiếp Tục Học                                         │
│  ┌────────────────────────────────────────────────────┐  │
│  │ [Ảnh bìa]  React Cơ Bản                           │  │
│  │            ████████████░░░░  65%                  │  │
│  │            Tiếp theo: Bài 8 - React Hooks          │  │
│  │                              [TIẾP TỤC HỌC →]     │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  📋 Tất Cả Khóa Học Của Tôi                [Xem tất]   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │ [Ảnh bìa]   │  │ [Ảnh bìa]   │  │ [Ảnh bìa]   │   │
│  │ Tên KH      │  │ Tên KH      │  │ Tên KH      │   │
│  │ ████░  65%  │  │ ██████ 100% │  │ ░░░░░   0%  │   │
│  │ [Đang học]  │  │ [Hoàn thành]│  │ [Bắt đầu]   │   │
│  └──────────────┘  └──────────────┘  └──────────────┘   │
└──────────────────────────────────────────────────────────┘
```

---

## 📹 WF-06: Trình Học Video (`SCR-LRN-03`)

```
┌──────────────────────────────────────────────────────────┐
│  ← Quay lại    React Cơ Bản > Chương 2 > Bài 5         │
├───────────────────────────────────────┬──────────────────┤
│                                       │  MỤC LỤC         │
│                                       │  ┌────────────┐  │
│    ┌─────────────────────────────┐    │  │✓ Chương 1  │  │
│    │                             │    │  │  ✓ Bài 1   │  │
│    │      VIDEO PLAYER           │    │  │  ✓ Bài 2   │  │
│    │         ▶                   │    │  │► Chương 2  │  │
│    │                             │    │  │  ✓ Bài 3   │  │
│    └─────────────────────────────┘    │  │  ✓ Bài 4   │  │
│    ████████████████░░░░░  08:30/15:00 │  │  ● Bài 5   │  │
│    [⏮] [⏯] [⏭]   [🔊]  [⛶] [⚙]    │  │  ○ Bài 6   │  │
│                                       │  │► Chương 3  │  │
│    Bài 5: React Hooks - useState      │  └────────────┘  │
│    Phần này dạy về...                 │                  │
│                                       │  Tiến độ: 65%    │
│    ┌─────────────────────────────┐    │  ████████░░░░░   │
│    │  [✓ ĐÁNH DẤU HOÀN THÀNH]   │    │                  │
│    └─────────────────────────────┘    │  [💬 Nhắn tin GV]│
└───────────────────────────────────────┴──────────────────┘
```

**Ghi Chú Bố Cục:**
- Layout 2 cột: Video player (75%) + Mục lục (25%)
- Nút "Đánh dấu hoàn thành" chỉ hiện khi đã xem ≥ 80%
- Mục lục hiển thị ✓ = hoàn thành, ● = đang xem, ○ = chưa xem
- Trên mobile: Mục lục ẩn, hiện khi kéo từ phải

---

## 🃏 WF-07: Trình Học Flashcard (`SCR-LRN-04`)

```
┌──────────────────────────────────────────────────────────┐
│  ← Quay lại         Flashcard: CSS Grid          5/12   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│              Thẻ 5 / 12  ████████░░░░  42%              │
│                                                          │
│         ┌─────────────────────────────────────┐         │
│         │                                     │         │
│         │          CSS Grid là gì?            │         │  ← Mặt trước
│         │                                     │         │
│         │      [Click để xem câu trả lời]     │         │
│         │              🔄                     │         │
│         │                                     │         │
│         └─────────────────────────────────────┘         │
│                                                          │
│         ┌──────────┐            ┌──────────┐            │
│         │  ← TRƯỚC │            │  SAU →   │            │
│         └──────────┘            └──────────┘            │
│                                                          │
│              [✓ ĐÁNH DẤU HOÀN THÀNH BÀI HỌC]           │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

**Ghi Chú Bố Cục:**
- Thẻ flashcard chiếm phần lớn màn hình, click để lật (flip animation)
- Progress bar hiển thị đang ở thẻ bao nhiêu / tổng
- Nút TRƯỚC/SAU để điều hướng

---

## 👨‍🏫 WF-08: Dashboard Instructor (`SCR-INS-01`)

```
┌──────────────────────────────────────────────────────────┐
│  [Logo]  [Dashboard] [Khóa học] [Tin nhắn] [🔔][👤]     │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  📊 Tổng Quan                                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │  5       │ │  1,234   │ │  78%     │ │  12      │   │
│  │ Khóa học │ │ Học viên │ │ Hoàn thành│ │ Tin nhắn │   │
│  │published │ │ tổng     │ │ TB       │ │ chưa đọc │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│                                                          │
│  📚 Khóa Học Của Tôi           [+ Tạo khóa học mới]     │
│  ┌────────────────────────────────────────────────────┐  │
│  │ [Ảnh] React Cơ Bản    Published   234 HV  [Sửa]  │  │
│  ├────────────────────────────────────────────────────┤  │
│  │ [Ảnh] Node.js API     Draft       -        [Sửa]  │  │
│  ├────────────────────────────────────────────────────┤  │
│  │ [Ảnh] MongoDB Guide   Published   89 HV   [Sửa]  │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  💬 Tin Nhắn Gần Đây                      [Xem tất cả] │
│  ┌────────────────────────────────────────────────────┐  │
│  │ [Avatar] Nguyễn A · "Thầy ơi bài 5 em không hiểu" │  │
│  │ [Avatar] Trần B   · "Cảm ơn thầy đã giải thích"  │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

---

## ✏️ WF-09: Quản Lý Nội Dung Khóa Học (`SCR-INS-05`)

```
┌──────────────────────────────────────────────────────────┐
│  ← Quay lại     React Cơ Bản — Quản lý nội dung         │
├──────────────────────────────────────────────────────────┤
│                                    [+ Thêm chương mới]  │
│                                                          │
│  ≡ Chương 1: Giới thiệu React              [✏][🗑]      │
│  ┌────────────────────────────────────────────────────┐  │
│  │  ≡ 📹 Bài 1: React là gì?          FREE  5:00 [✏][🗑]│
│  │  ≡ 🃏 Bài 2: JSX cơ bản                  3:00 [✏][🗑]│
│  │  ≡ 📝 Bài 3: Components                       [✏][🗑]│
│  │                         [+ Thêm bài học]           │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ≡ Chương 2: React Hooks                   [✏][🗑]      │
│  ┌────────────────────────────────────────────────────┐  │
│  │  ≡ 📹 Bài 4: useState Hook         10:00 [✏][🗑]   │
│  │  ≡ 📹 Bài 5: useEffect Hook        12:00 [✏][🗑]   │
│  │                         [+ Thêm bài học]           │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  [+ Thêm chương mới]              [🚀 PUBLISH KHÓA HỌC] │
└──────────────────────────────────────────────────────────┘
```

**Ghi Chú Bố Cục:**
- Ký hiệu ≡ là handle để kéo thả (drag-and-drop) sắp xếp
- Badge FREE hiển thị bài học preview miễn phí
- Icon 📹 🃏 📝 phân biệt loại bài học

---

## 🛡️ WF-10: Dashboard Admin (`SCR-ADM-01`)

```
┌──────────────────────────────────────────────────────────┐
│  [Logo]  ADMIN PANEL                         [🔔][👤]   │
├──────────┬───────────────────────────────────────────────┤
│ SIDEBAR  │                                               │
│          │  📊 Tổng Quan Hệ Thống                        │
│ 📊 Dash  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐│
│ 👥 Users │  │ 10,234 │ │  89    │ │   15   │ │   7    ││
│ 📚 Courses│  │ Người  │ │ Khóa   │ │ Ticket │ │ Ticket ││
│ 🎫 Tickets│  │ dùng   │ │ học    │ │ open   │ │ urgent ││
│ 📋 Logs  │  └────────┘ └────────┘ └────────┘ └────────┘│
│          │                                               │
│          │  👥 Người Dùng Mới Hôm Nay         [Xem tất] │
│          │  ┌────────────────────────────────────────┐  │
│          │  │ [Av] Nguyễn A  learner  09:30  [Xem]  │  │
│          │  │ [Av] Trần B    learner  10:15  [Xem]  │  │
│          │  │ [Av] Lê C      learner  11:00  [Xem]  │  │
│          │  └────────────────────────────────────────┘  │
│          │                                               │
│          │  🎫 Ticket Cần Xử Lý                [Xem tất]│
│          │  ┌────────────────────────────────────────┐  │
│          │  │ #001 "Không vào được khóa học" HIGH🔴  │  │
│          │  │ #002 "Lỗi upload video"        MED 🟡  │  │
│          │  └────────────────────────────────────────┘  │
└──────────┴───────────────────────────────────────────────┘
```

---

## 📋 Tổng Hợp Wireframe

| Mã | Màn Hình | Actor | Layout Chính |
|----|---------|-------|-------------|
| WF-01 | Đăng Nhập | 🌐 Public | Form căn giữa |
| WF-02 | Trang Chủ | 🌐 Public | Full-width, Hero + Grid |
| WF-03 | Tìm Kiếm | 🌐 🎓 | 2 cột: Sidebar filter + Grid kết quả |
| WF-04 | Chi Tiết KH | 🌐 🎓 | 2 cột: Nội dung + Sidebar CTA |
| WF-05 | Dashboard Learner | 🎓 | Stats + Cards |
| WF-06 | Trình Học Video | 🎓 | 2 cột: Video player + Mục lục |
| WF-07 | Trình Học Flashcard | 🎓 | Thẻ căn giữa + Navigation |
| WF-08 | Dashboard Instructor | 👨‍🏫 | Stats + List + Messages |
| WF-09 | Quản Lý Nội Dung | 👨‍🏫 | List có thể kéo thả |
| WF-10 | Dashboard Admin | 🛡️ | Sidebar nav + Stats + Lists |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
