import { type ChangeEvent, useId } from "react";
import { Button } from "../../../shared/components/Button";
import { formatFileSize, uploadPolicies } from "../upload.validation";
import type { UploadEndpoint } from "../upload.types";
import { useFileUpload } from "../useFileUpload";
import { UploadPreview } from "./UploadPreview";

type FileUploadFieldProps = {
  label: string;
  endpoint: UploadEndpoint;
  accept: string;
  currentUrl?: string | null;
  onUploaded(publicUrl: string, assetId: string): void;
  helpText?: string;
};

export function FileUploadField({
  label,
  endpoint,
  accept,
  currentUrl,
  onUploaded,
  helpText
}: FileUploadFieldProps) {
  const inputId = useId();
  const upload = useFileUpload(endpoint);
  const policy = uploadPolicies[endpoint];
  const previewUrl = upload.result?.asset.public_url ?? currentUrl;
  const fileName = upload.selectedFile?.name ?? null;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const [file] = Array.from(event.target.files ?? []);

    if (!file) {
      return;
    }

    const result = await upload.start(file);

    if (result) {
      onUploaded(result.asset.public_url, result.asset._id);
    }

    event.target.value = "";
  }

  return (
    <section className="file-upload-field" role="group" aria-labelledby={`${inputId}-label`}>
      <div className="file-upload-field__header">
        <div>
          <span id={`${inputId}-label`} className="file-upload-field__label">
            {label}
          </span>
          <span className="field-hint">
            {helpText ?? `Max ${formatFileSize(policy.maxSizeBytes)}`}
          </span>
        </div>
        <label className="button button--secondary" htmlFor={inputId}>
          Choose file
        </label>
      </div>

      <input
        id={inputId}
        className="file-upload-field__input"
        type="file"
        accept={accept}
        aria-label={`${label} file`}
        onChange={(event) => void handleFileChange(event)}
      />

      <UploadPreview endpoint={endpoint} url={previewUrl} fileName={fileName} />

      {upload.status === "uploading" ? (
        <div className="upload-progress">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={upload.progress}
          >
            <span style={{ width: `${upload.progress}%` }} />
          </div>
          <span>{upload.progress}%</span>
          <Button type="button" variant="ghost" onClick={upload.cancel}>
            Cancel
          </Button>
        </div>
      ) : null}

      {upload.error ? (
        <div className="upload-error" role="alert">
          <span>{upload.error.message}</span>
          {upload.error.requestId ? <small>Request ID: {upload.error.requestId}</small> : null}
          {upload.selectedFile ? (
            <Button type="button" variant="ghost" onClick={() => void upload.retry()}>
              Retry
            </Button>
          ) : null}
        </div>
      ) : null}

      {upload.status === "uploaded" ? <p className="upload-success">Upload complete.</p> : null}
    </section>
  );
}
