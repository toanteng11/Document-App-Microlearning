import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser } from "../../src/features/auth/auth.types";
import { LessonEditorForm } from "../../src/features/content/components/LessonEditorForm";
import type { LessonFormValues } from "../../src/features/content/lessonContent";
import { CourseForm } from "../../src/features/instructor/components/CourseForm";
import { ProfileForm } from "../../src/features/profile/ProfileForm";

type MockMode = "success" | "error" | "hold";

class MockXMLHttpRequest {
  static requests: MockXMLHttpRequest[] = [];
  static mode: MockMode = "success";
  static responseUrl = "https://cdn.example.test/uploaded-media.png";

  public status = 0;
  public responseText = "";
  public withCredentials = false;
  public onload: (() => void) | null = null;
  public onerror: (() => void) | null = null;
  public onabort: (() => void) | null = null;
  public upload: {
    onprogress: ((event: ProgressEvent) => void) | null;
  } = {
    onprogress: null
  };
  public headers: Record<string, string> = {};
  public method = "";
  public url = "";

  open(method: string, url: string): void {
    this.method = method;
    this.url = url;
  }

  setRequestHeader(name: string, value: string): void {
    this.headers[name] = value;
  }

  send(_body: XMLHttpRequestBodyInit | null): void {
    MockXMLHttpRequest.requests.push(this);
    this.upload.onprogress?.({
      lengthComputable: true,
      loaded: 50,
      total: 100
    } as ProgressEvent);

    if (MockXMLHttpRequest.mode === "hold") {
      return;
    }

    window.setTimeout(() => {
      if (MockXMLHttpRequest.mode === "error") {
        this.status = 400;
        this.responseText = JSON.stringify({
          error: {
            message: "File content does not match the declared type.",
            code: "UPLOAD_INVALID_TYPE",
            statusCode: 400,
            requestId: "req_server_error"
          }
        });
      } else {
        this.status = 201;
        this.responseText = JSON.stringify({
          asset: {
            _id: "asset_1",
            usage_type: "avatar",
            mime_type: "image/png",
            extension: "png",
            size_bytes: 1200,
            provider: "cloudinary",
            public_url: MockXMLHttpRequest.responseUrl,
            created_at: "2026-07-01T00:00:00.000Z"
          },
          requestId: "req_success"
        });
      }

      this.onload?.();
    }, 0);
  }

  abort(): void {
    this.onabort?.();
  }
}

const profileUser: AuthUser = {
  _id: "user_1",
  full_name: "Learner One",
  email: "learner@example.test",
  roles: ["learner"],
  bio: "",
  avatar_url: null,
  is_active: true
};

function createFile(name: string, type: string, size = 16) {
  return new File([new Uint8Array(size)], name, { type });
}

describe("Sprint 7 upload frontend", () => {
  beforeEach(() => {
    MockXMLHttpRequest.requests = [];
    MockXMLHttpRequest.mode = "success";
    MockXMLHttpRequest.responseUrl = "https://cdn.example.test/uploaded-media.png";
    vi.stubGlobal("XMLHttpRequest", MockXMLHttpRequest);
    document.cookie = "csrfToken=csrf_from_cookie; path=/";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.cookie = "csrfToken=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  });

  it("rejects an invalid avatar file locally without sending an upload request", async () => {
    render(
      <ProfileForm
        user={profileUser}
        isSubmitting={false}
        onSubmit={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Avatar upload file"), {
      target: {
        files: [createFile("avatar.png", "text/plain")]
      }
    });

    expect(await screen.findByText("Only JPG, PNG or WebP is allowed.")).toBeInTheDocument();
    expect(MockXMLHttpRequest.requests).toHaveLength(0);
  });

  it("uploads an avatar, sends CSRF header and populates the Avatar URL field", async () => {
    const user = userEvent.setup();

    render(
      <ProfileForm
        user={profileUser}
        isSubmitting={false}
        onSubmit={vi.fn()}
      />
    );

    await user.upload(
      screen.getByLabelText("Avatar upload file"),
      createFile("avatar.png", "image/png")
    );

    await waitFor(() =>
      expect(screen.getByLabelText("Avatar URL")).toHaveValue(
        "https://cdn.example.test/uploaded-media.png"
      )
    );
    expect(MockXMLHttpRequest.requests[0].url).toContain("/upload/avatar");
    expect(MockXMLHttpRequest.requests[0].headers["X-CSRF-Token"]).toBe("csrf_from_cookie");
    expect(screen.getByRole("button", { name: "Lưu hồ sơ" })).toBeEnabled();
  });

  it("maps server upload errors with requestId", async () => {
    const user = userEvent.setup();
    MockXMLHttpRequest.mode = "error";

    render(
      <ProfileForm
        user={profileUser}
        isSubmitting={false}
        onSubmit={vi.fn()}
      />
    );

    await user.upload(
      screen.getByLabelText("Avatar upload file"),
      createFile("avatar.png", "image/png")
    );

    expect(
      await screen.findByText("File content does not match the declared type.")
    ).toBeInTheDocument();
    expect(screen.getByText("Request ID: req_server_error")).toBeInTheDocument();
  });

  it("uploads a course thumbnail and populates the existing thumbnail URL field", async () => {
    const user = userEvent.setup();

    render(
      <CourseForm
        mode="edit"
        isSubmitting={false}
        course={{
          _id: "course_1",
          title: "React Microlearning Basics",
          description: "A focused React course built from short lessons.",
          thumbnail_url: null,
          price: 0,
          level: "beginner",
          category: "technology",
          tags: ["react"],
          status: "draft",
          is_free_preview: true,
          total_lessons: 0,
          total_duration_min: 0,
          enrollment_count: 0,
          created_at: "2026-07-01T00:00:00.000Z",
          updated_at: "2026-07-01T00:00:00.000Z",
          instructor: {
            _id: "user_instructor",
            full_name: "Instructor One",
            email: "instructor@example.test",
            avatar_url: null
          }
        }}
        onSubmit={vi.fn()}
      />
    );

    const uploadSection = screen.getByRole("group", { name: "Thumbnail upload" });

    await user.upload(
      within(uploadSection).getByLabelText("Thumbnail upload file"),
      createFile("thumbnail.webp", "image/webp")
    );

    await waitFor(() =>
      expect(screen.getByLabelText("Thumbnail URL")).toHaveValue(
        "https://cdn.example.test/uploaded-media.png"
      )
    );
    expect(MockXMLHttpRequest.requests[0].url).toContain("/upload/course-thumbnail");
  });

  it("uploads a course thumbnail before saving a new draft", async () => {
    const user = userEvent.setup();

    render(<CourseForm mode="create" isSubmitting={false} onSubmit={vi.fn()} />);

    const uploadSection = screen.getByRole("group", { name: "Thumbnail upload" });

    await user.upload(
      within(uploadSection).getByLabelText("Thumbnail upload file"),
      createFile("draft-thumbnail.png", "image/png")
    );

    await waitFor(() =>
      expect(screen.getByLabelText("Thumbnail URL")).toHaveValue(
        "https://cdn.example.test/uploaded-media.png"
      )
    );
    expect(MockXMLHttpRequest.requests[0].url).toContain("/upload/course-thumbnail");
  });

  it("supports canceling a lesson video upload", async () => {
    const user = userEvent.setup();
    MockXMLHttpRequest.mode = "hold";

    render(
      <LessonEditorForm
        type="video"
        mode="create"
        onSubmit={vi.fn<(values: LessonFormValues) => void>()}
      />
    );

    const videoUploadSection = screen.getByRole("group", { name: "Video upload" });

    await user.upload(
      within(videoUploadSection).getByLabelText("Video upload file"),
      createFile("lesson.mp4", "video/mp4")
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(await screen.findByText("Upload canceled.")).toBeInTheDocument();
  });

  it("uploads a lesson video and populates the video URL field", async () => {
    const user = userEvent.setup();
    MockXMLHttpRequest.responseUrl = "https://cdn.example.test/lesson.mp4";

    render(
      <LessonEditorForm
        type="video"
        mode="create"
        onSubmit={vi.fn<(values: LessonFormValues) => void>()}
      />
    );

    const videoUploadSection = screen.getByRole("group", { name: "Video upload" });

    await user.upload(
      within(videoUploadSection).getByLabelText("Video upload file"),
      createFile("lesson.mp4", "video/mp4")
    );

    await waitFor(() =>
      expect(screen.getByLabelText("Video URL")).toHaveValue("https://cdn.example.test/lesson.mp4")
    );
    expect(MockXMLHttpRequest.requests[0].url).toContain("/upload/lesson-video");
  });
});
