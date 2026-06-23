import {
  normalizeFullName,
  normalizeOptionalAvatarUrl,
  normalizeOptionalBio
} from "../auth/auth.validation";

export type UpdateMyProfileInput = {
  full_name?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
};

export function normalizeUpdateMyProfileInput(input: UpdateMyProfileInput): {
  full_name?: string;
  bio?: string | null;
  avatar_url?: string | null;
} {
  return {
    ...(input.full_name !== undefined && input.full_name !== null
      ? { full_name: normalizeFullName(input.full_name) }
      : {}),
    ...(input.bio !== undefined ? { bio: normalizeOptionalBio(input.bio) } : {}),
    ...(input.avatar_url !== undefined
      ? { avatar_url: normalizeOptionalAvatarUrl(input.avatar_url) }
      : {})
  };
}
