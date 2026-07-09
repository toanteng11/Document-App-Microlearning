import { UserModel, type UserDocument } from "../../models/User.model";
import type { GraphQLContext } from "../../graphql/context";
import { AuthenticationError, NotFoundError } from "../../shared/errors";
import { requireAuth, requireCsrf } from "../auth/auth.guards";
import { linkUploadAssetByUrl } from "../upload/upload.service";
import { normalizeUpdateMyProfileInput, type UpdateMyProfileInput } from "./profile.validation";

export async function getMyProfile(context: GraphQLContext): Promise<UserDocument> {
  const user = requireAuth(context);
  const profile = (await UserModel.findById(user._id)) as UserDocument | null;

  if (!profile) {
    throw new AuthenticationError("Người dùng không tồn tại");
  }

  return profile;
}

export async function updateMyProfile(
  input: UpdateMyProfileInput,
  context: GraphQLContext
): Promise<UserDocument> {
  const user = requireAuth(context);
  requireCsrf(context);

  const update = normalizeUpdateMyProfileInput(input);
  const updatedProfile = (await UserModel.findByIdAndUpdate(
    user._id,
    {
      $set: update
    },
    {
      new: true,
      runValidators: true
    }
  )) as UserDocument | null;

  if (!updatedProfile) {
    throw new NotFoundError("Hồ sơ người dùng không tồn tại");
  }

  if (Object.prototype.hasOwnProperty.call(update, "avatar_url")) {
    await linkUploadAssetByUrl({
      publicUrl: update.avatar_url,
      usageType: "avatar",
      targetType: "user",
      targetId: user._id
    });
  }

  return updatedProfile;
}
