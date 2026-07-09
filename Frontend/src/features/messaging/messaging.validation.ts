export const MESSAGE_CONTENT_MAX_LENGTH = 2000;

export function validateMessageContent(value: string): string | null {
  const trimmedValue = value.trim();

  if (trimmedValue.length === 0) {
    return "Tin nhắn không được để trống.";
  }

  if (trimmedValue.length > MESSAGE_CONTENT_MAX_LENGTH) {
    return "Tin nhắn tối đa 2000 ký tự.";
  }

  return null;
}
