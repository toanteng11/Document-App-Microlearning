# Payment Session MVP

> **Mục đích:** Đặc tả dữ liệu và hành vi thanh toán mô phỏng cho khóa học trả phí trong MVP. Tài liệu này không mô tả tích hợp ngân hàng/payment provider thật.

---

## 1. Phạm Vi

MVP cho phép Learner đăng ký khóa học trả phí thông qua một checkout mô phỏng:

1. Learner bấm đăng ký khóa học `price > 0`.
2. Backend tạo `payment_sessions.status = pending`.
3. UI hiển thị số tiền và countdown.
4. Learner bấm thanh toán.
5. Backend chuyển session sang `paid` và tạo enrollment active.

Không có nhập thẻ, QR thật, callback ngân hàng, refund hoặc revenue report trong MVP.

---

## 2. Trạng Thái

| Status | Ý nghĩa |
|---|---|
| `pending` | Session vừa tạo, countdown còn hạn |
| `paid` | Learner đã bấm thanh toán và được cấp enrollment |
| `expired` | Countdown hết hạn, không được confirm |
| `cancelled` | User/system hủy session nếu cần |

---

## 3. Quy Tắc Chính

| Rule | Nội dung |
|---|---|
| PAY-MVP-01 | Chỉ tạo session cho course `published` và `price > 0` |
| PAY-MVP-02 | `amount` lấy từ `courses.price`, frontend không gửi amount |
| PAY-MVP-03 | Session hết hạn thì không tạo enrollment |
| PAY-MVP-04 | Confirm payment phải idempotent |
| PAY-MVP-05 | Một Learner không được có nhiều enrollment active cho cùng course |
| PAY-MVP-06 | Payment provider thật là future scope |

---

## 4. Output Sau Khi Paid

Khi `confirmPaymentSession` thành công:

- `payment_sessions.status = paid`
- `payment_sessions.paid_at = now`
- Tạo hoặc reactivate `enrollments.status = active`
- Tạo notification enrollment success
- Redirect Learner tới progress/dashboard để học bình thường
