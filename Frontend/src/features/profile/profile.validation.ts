import { validateFullName, type FieldErrors } from "../auth/auth.validation";

export function validateProfileForm(values: {
  full_name: string;
  bio: string;
  avatar_url: string;
}): FieldErrors<"full_name" | "bio" | "avatar_url"> {
  let avatarError: string | undefined;

  if (values.avatar_url.trim()) {
    try {
      new URL(values.avatar_url.trim());
    } catch (_error) {
      avatarError = "URL ảnh đại diện không hợp lệ";
    }
  }

  return {
    ...(validateFullName(values.full_name)
      ? { full_name: validateFullName(values.full_name) ?? undefined }
      : {}),
    ...(values.bio.length > 500 ? { bio: "Bio không vượt quá 500 ký tự" } : {}),
    ...(avatarError ? { avatar_url: avatarError } : {})
  };
}
