import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { FormAlert } from "../features/auth/components/FormAlert";
import type { AuthUser } from "../features/auth/auth.types";
import type { FieldErrors } from "../features/auth/auth.validation";
import { useAuth } from "../features/auth/useAuth";
import { ProfileForm } from "../features/profile/ProfileForm";
import type { UpdateMyProfileInput } from "../features/profile/profile.types";
import { UPDATE_MY_PROFILE_MUTATION } from "../graphql/mutations/profile";
import { GET_MY_PROFILE_QUERY } from "../graphql/queries/profile";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type ProfileFields = "full_name" | "bio" | "avatar_url";

export function ProfilePage() {
  const auth = useAuth();
  const { data, loading, error, refetch } = useQuery<{ getMyProfile: AuthUser }>(
    GET_MY_PROFILE_QUERY,
    {
      fetchPolicy: "cache-and-network"
    }
  );
  const [updateMyProfile] = useMutation<
    { updateMyProfile: AuthUser },
    { input: UpdateMyProfileInput }
  >(UPDATE_MY_PROFILE_MUTATION);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ProfileFields>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const profile = data?.getMyProfile ?? auth.user;

  async function handleSubmit(values: { full_name: string; bio: string; avatar_url: string }) {
    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);

    try {
      await updateMyProfile({
        variables: {
          input: {
            full_name: values.full_name.trim(),
            bio: values.bio.trim() || null,
            avatar_url: values.avatar_url.trim() || null
          }
        }
      });
      await refetch();
      await auth.refetchMe();
      setSuccessMessage("Hồ sơ đã được cập nhật");
    } catch (submitError) {
      const appError = extractAppError(submitError);

      if (
        appError.field === "full_name" ||
        appError.field === "bio" ||
        appError.field === "avatar_url"
      ) {
        setFieldErrors({ [appError.field]: appError.message });
      } else {
        setFormError(appError.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading && !profile) {
    return <LoadingState title="Đang tải hồ sơ" />;
  }

  if (error && !profile) {
    const appError = extractAppError(error);
    return (
      <ErrorState
        title="Không tải được hồ sơ"
        description={appError.message}
        actionLabel="Thử lại"
        onAction={() => void refetch()}
      />
    );
  }

  if (!profile) {
    return (
      <ErrorState
        title="Không có dữ liệu hồ sơ"
        description="Vui lòng đăng nhập lại để tiếp tục."
      />
    );
  }

  const avatarInitial = profile.full_name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Hồ sơ</p>
      <h1>Thông tin cá nhân</h1>
      <p className="lede">Email chỉ đọc trong MVP. Tên, bio và avatar URL có thể cập nhật.</p>
      <div className="profile-summary">
        <div className="avatar-preview" aria-hidden="true">
          {profile.avatar_url ? <img src={profile.avatar_url} alt="" /> : avatarInitial}
        </div>
        <div>
          <strong>{profile.full_name}</strong>
          <span>{profile.email}</span>
        </div>
      </div>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      {successMessage ? <FormAlert type="success">{successMessage}</FormAlert> : null}
      <ProfileForm
        key={`${profile._id}-${profile.updated_at ?? ""}`}
        user={profile}
        isSubmitting={isSubmitting}
        fieldErrors={fieldErrors}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
