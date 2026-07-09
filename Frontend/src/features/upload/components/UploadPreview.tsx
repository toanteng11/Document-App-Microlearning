import type { UploadEndpoint } from "../upload.types";

type UploadPreviewProps = {
  endpoint: UploadEndpoint;
  url?: string | null;
  fileName?: string | null;
};

export function UploadPreview({ endpoint, url, fileName }: UploadPreviewProps) {
  if (!url && !fileName) {
    return <div className="upload-preview upload-preview--empty">No media selected</div>;
  }

  if (url && endpoint !== "lesson-video") {
    return (
      <div className="upload-preview">
        <img src={url} alt="" />
      </div>
    );
  }

  return (
    <div className="upload-preview upload-preview--file">
      <strong>{fileName ?? "Uploaded media"}</strong>
      {url ? <span>{url}</span> : null}
    </div>
  );
}
