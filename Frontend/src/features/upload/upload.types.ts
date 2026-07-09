export type UploadEndpoint =
  | "avatar"
  | "course-thumbnail"
  | "lesson-thumbnail"
  | "lesson-video";

export type UploadAsset = {
  _id: string;
  usage_type: "avatar" | "course_thumbnail" | "lesson_thumbnail" | "lesson_video";
  mime_type: string;
  extension: string;
  size_bytes: number;
  provider: "local" | "cloudinary";
  public_url: string;
  created_at: string;
};

export type UploadResult = {
  asset: UploadAsset;
  requestId: string;
};

export type UploadProgress = {
  loaded: number;
  total: number;
  percent: number;
};

export type UploadClientError = {
  message: string;
  code: string;
  statusCode?: number;
  requestId?: string;
  field?: string;
};
