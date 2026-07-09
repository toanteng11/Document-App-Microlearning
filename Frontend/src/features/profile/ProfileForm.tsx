import { type FormEvent, useState } from "react";
import type { AuthUser } from "../auth/auth.types";
import { hasErrors, type FieldErrors } from "../auth/auth.validation";
import { Button } from "../../shared/components/Button";
import { FormField } from "../../shared/components/FormField";
import { FileUploadField } from "../upload/components/FileUploadField";
import { validateProfileForm } from "./profile.validation";

type ProfileFields = "full_name" | "bio" | "avatar_url";

type ProfileFormProps = {
  user: AuthUser;
  isSubmitting: boolean;
  fieldErrors?: FieldErrors<ProfileFields>;
  onSubmit(values: { full_name: string; bio: string; avatar_url: string }): Promise<void>;
};

export function ProfileForm({ user, isSubmitting, fieldErrors = {}, onSubmit }: ProfileFormProps) {
  const [values, setValues] = useState({
    full_name: user.full_name ?? "",
    email: user.email ?? "",
    bio: user.bio ?? "",
    avatar_url: user.avatar_url ?? ""
  });
  const [localErrors, setLocalErrors] = useState<FieldErrors<ProfileFields>>({});
  const hasChanges =
    values.full_name.trim() !== (user.full_name ?? "").trim() ||
    values.bio.trim() !== (user.bio ?? "").trim() ||
    values.avatar_url.trim() !== (user.avatar_url ?? "").trim();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasChanges) {
      return;
    }

    const nextErrors = validateProfileForm(values);
    setLocalErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      return;
    }

    await onSubmit(values);
  }

  const errors = {
    ...localErrors,
    ...fieldErrors
  };

  return (
    <form className="stack-form" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Họ tên"
        name="full_name"
        value={values.full_name}
        error={errors.full_name}
        onChange={(event) =>
          setValues((current) => ({ ...current, full_name: event.target.value }))
        }
      />
      <FormField label="Email" name="email" value={values.email} readOnly />
      <FormField
        label="Bio"
        name="bio"
        multiline
        rows={5}
        value={values.bio}
        error={errors.bio}
        onChange={(event) => setValues((current) => ({ ...current, bio: event.target.value }))}
      />
      <FileUploadField
        label="Avatar upload"
        endpoint="avatar"
        accept="image/jpeg,image/png,image/webp"
        currentUrl={values.avatar_url}
        helpText="JPG, PNG or WebP. Max 2MB."
        onUploaded={(publicUrl) =>
          setValues((current) => ({
            ...current,
            avatar_url: publicUrl
          }))
        }
      />
      <FormField
        label="Avatar URL"
        name="avatar_url"
        value={values.avatar_url}
        error={errors.avatar_url}
        onChange={(event) =>
          setValues((current) => ({ ...current, avatar_url: event.target.value }))
        }
      />
      <div className="form-actions">
        <Button type="submit" disabled={isSubmitting || !hasChanges}>
          {isSubmitting ? "Đang lưu" : "Lưu hồ sơ"}
        </Button>
      </div>
    </form>
  );
}
