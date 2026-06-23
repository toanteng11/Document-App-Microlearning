export type ApiErrorCode =
  | "BAD_USER_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYMENT_SESSION_EXPIRED"
  | "RATE_LIMITED"
  | "INTERNAL_SERVER_ERROR";

const errorMessages: Record<ApiErrorCode, string> = {
  BAD_USER_INPUT: "Dữ liệu gửi lên chưa hợp lệ.",
  UNAUTHENTICATED: "Bạn cần đăng nhập để tiếp tục.",
  FORBIDDEN: "Bạn không có quyền thực hiện hành động này.",
  NOT_FOUND: "Không tìm thấy dữ liệu cần truy cập.",
  CONFLICT: "Dữ liệu đang bị trùng hoặc xung đột.",
  PAYMENT_SESSION_EXPIRED: "Phiên thanh toán đã hết hạn. Vui lòng tạo phiên mới.",
  RATE_LIMITED: "Bạn thao tác quá nhanh. Vui lòng thử lại sau.",
  INTERNAL_SERVER_ERROR: "Hệ thống đang gặp sự cố. Vui lòng thử lại sau."
};

export function getApiErrorMessage(code?: string): string {
  if (code && code in errorMessages) {
    return errorMessages[code as ApiErrorCode];
  }

  return errorMessages.INTERNAL_SERVER_ERROR;
}
