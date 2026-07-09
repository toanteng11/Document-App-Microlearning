import { graphqlConfig } from "../../graphql/client";
import { getCookieValue } from "../../shared/lib/cookies";
import { normalizeRestError } from "../../shared/lib/restErrors";
import type {
  UploadClientError,
  UploadEndpoint,
  UploadProgress,
  UploadResult
} from "./upload.types";

const configuredUploadUrl = import.meta.env.VITE_UPLOAD_URL || import.meta.env.VITE_API_BASE_URL;
const fallbackApiUrl = graphqlConfig.graphqlUrl.replace(/\/graphql\/?$/, "");
const uploadBaseUrl = (configuredUploadUrl || fallbackApiUrl || "http://localhost:4000").replace(
  /\/$/,
  ""
);

function createRequestId(): string {
  return crypto.randomUUID?.() ?? `req_${Date.now()}`;
}

export function uploadFile(input: {
  endpoint: UploadEndpoint;
  file: File;
  onProgress?: (progress: UploadProgress) => void;
  signal?: AbortSignal;
}): Promise<UploadResult> {
  return new Promise((resolve, reject: (error: UploadClientError) => void) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    const csrfToken = getCookieValue("csrfToken");

    formData.append("file", input.file);
    xhr.open("POST", `${uploadBaseUrl}/upload/${input.endpoint}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("X-Request-Id", createRequestId());

    if (csrfToken) {
      xhr.setRequestHeader("X-CSRF-Token", csrfToken);
    }

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) {
        return;
      }

      input.onProgress?.({
        loaded: event.loaded,
        total: event.total,
        percent: Math.round((event.loaded / event.total) * 100)
      });
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText) as UploadResult);
        return;
      }

      reject(normalizeRestError(xhr.responseText, xhr.status));
    };

    xhr.onerror = () => {
      reject({
        message: "Could not reach upload server.",
        code: "UPLOAD_NETWORK_ERROR"
      });
    };

    xhr.onabort = () => {
      reject({
        message: "Upload canceled.",
        code: "UPLOAD_CANCELED"
      });
    };

    input.signal?.addEventListener(
      "abort",
      () => {
        xhr.abort();
      },
      {
        once: true
      }
    );

    xhr.send(formData);
  });
}

export const uploadConfig = {
  uploadBaseUrl
};
