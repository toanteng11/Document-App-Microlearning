import { useRef, useState } from "react";
import { uploadFile } from "./upload.client";
import { validateUploadFile } from "./upload.validation";
import type { UploadClientError, UploadEndpoint, UploadResult } from "./upload.types";

type UploadStatus = "idle" | "uploading" | "uploaded" | "error" | "canceled";

export function useFileUpload(endpoint: UploadEndpoint) {
  const abortControllerRef = useRef<AbortController | null>(null);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<UploadClientError | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);

  async function start(file: File): Promise<UploadResult | null> {
    const validationError = validateUploadFile(file, endpoint);

    setSelectedFile(file);
    setError(null);
    setResult(null);
    setProgress(0);

    if (validationError) {
      setStatus("error");
      setError(validationError);
      return null;
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setStatus("uploading");

    try {
      const uploadResult = await uploadFile({
        endpoint,
        file,
        signal: abortController.signal,
        onProgress: (nextProgress) => setProgress(nextProgress.percent)
      });

      setResult(uploadResult);
      setStatus("uploaded");
      setProgress(100);
      return uploadResult;
    } catch (uploadError) {
      const normalizedError = uploadError as UploadClientError;
      setError(normalizedError);
      setStatus(normalizedError.code === "UPLOAD_CANCELED" ? "canceled" : "error");
      return null;
    } finally {
      abortControllerRef.current = null;
    }
  }

  function cancel() {
    abortControllerRef.current?.abort();
  }

  function retry(): Promise<UploadResult | null> {
    if (!selectedFile) {
      return Promise.resolve(null);
    }

    return start(selectedFile);
  }

  function reset() {
    abortControllerRef.current?.abort();
    setStatus("idle");
    setProgress(0);
    setSelectedFile(null);
    setError(null);
    setResult(null);
  }

  return {
    status,
    progress,
    selectedFile,
    error,
    result,
    start,
    cancel,
    retry,
    reset
  };
}
