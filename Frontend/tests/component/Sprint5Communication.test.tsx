import { MockedProvider } from "@apollo/client/testing/react";
import type { MockedResponse } from "@apollo/client/testing";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "../../src/features/auth/auth-context";
import type { AuthUser } from "../../src/features/auth/auth.types";
import { MessageComposer } from "../../src/features/messaging/components/MessageComposer";
import type { Conversation, Message } from "../../src/features/messaging/messaging.types";
import { NotificationList } from "../../src/features/notifications/components/NotificationList";
import type { AppNotification } from "../../src/features/notifications/notification.types";
import { TicketForm } from "../../src/features/tickets/components/TicketForm";
import { TicketWorkflowActions } from "../../src/features/tickets/components/TicketWorkflowActions";
import type { SupportTicket } from "../../src/features/tickets/ticket.types";
import {
  GET_CONVERSATION_QUERY,
  GET_MY_CONVERSATIONS_QUERY
} from "../../src/graphql/queries/messages";
import { MessagingInboxPage } from "../../src/routes/MessagingInboxPage";

const learnerUser: AuthUser = {
  _id: "learner_1",
  full_name: "Learner One",
  email: "learner@example.test",
  avatar_url: null,
  roles: ["learner"],
  bio: null,
  is_active: true,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z"
};

const instructorUser: AuthUser = {
  _id: "instructor_1",
  full_name: "Instructor One",
  email: "instructor@example.test",
  avatar_url: null,
  roles: ["instructor"],
  bio: null,
  is_active: true,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z"
};

const adminUser: AuthUser = {
  _id: "admin_1",
  full_name: "Admin One",
  email: "admin@example.test",
  avatar_url: null,
  roles: ["admin"],
  bio: null,
  is_active: true,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z"
};

const authValue: AuthContextValue = {
  status: "authenticated",
  user: learnerUser,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
  refetchMe: vi.fn()
};

const course = {
  __typename: "Course" as const,
  _id: "course_1",
  title: "React Microlearning",
  description: "Short React lessons.",
  thumbnail_url: null,
  price: 0,
  level: "beginner" as const,
  category: "technology" as const,
  tags: ["react"],
  status: "published" as const,
  is_free_preview: true,
  total_lessons: 5,
  total_duration_min: 25,
  enrollment_count: 10,
  created_at: "2026-06-24T00:00:00.000Z",
  updated_at: "2026-06-24T00:00:00.000Z",
  instructor: {
    _id: instructorUser._id,
    full_name: instructorUser.full_name,
    email: instructorUser.email,
    avatar_url: null
  }
};

const firstMessage: Message = {
  __typename: "Message",
  _id: "message_1",
  sender: instructorUser,
  receiver: learnerUser,
  course,
  content: "Please review lesson one.",
  is_read: false,
  moderation_status: "visible",
  deleted_at: null,
  sent_at: "2026-06-24T01:00:00.000Z"
};

const conversation: Conversation = {
  __typename: "Conversation",
  partner: instructorUser,
  course,
  last_message: firstMessage,
  unread_count: 1
};

function renderWithProviders(ui: React.ReactElement, mocks: MockedResponse[] = []) {
  return render(
    <MockedProvider mocks={mocks}>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </MockedProvider>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Sprint 5 communication frontend", () => {
  it("renders a messaging inbox conversation from GraphQL mocks", async () => {
    renderWithProviders(<MessagingInboxPage roleLabel="Learner" />, [
      {
        request: {
          query: GET_MY_CONVERSATIONS_QUERY
        },
        result: {
          data: {
            getMyConversations: [conversation]
          }
        }
      },
      {
        request: {
          query: GET_CONVERSATION_QUERY,
          variables: {
            partnerId: instructorUser._id,
            courseId: course._id,
            pagination: {
              page: 1,
              limit: 50
            }
          }
        },
        result: {
          data: {
            getConversation: {
              __typename: "MessageListResult",
              messages: [firstMessage],
              pagination: {
                __typename: "PaginationInfo",
                total: 1,
                page: 1,
                limit: 50,
                totalPages: 1,
                hasNextPage: false,
                hasPrevPage: false
              }
            }
          }
        }
      }
    ]);

    expect(await screen.findByRole("heading", { name: "Tin nhắn khóa học" })).toBeInTheDocument();
    expect((await screen.findAllByText("React Microlearning")).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("Please review lesson one.")).length).toBeGreaterThan(0);
  });

  it("keeps message composer disabled for empty content and shows max length validation", async () => {
    const onSend = vi.fn(async () => true);
    render(<MessageComposer onSend={onSend} />);

    const sendButton = screen.getByRole("button", { name: "Gửi tin nhắn" });
    expect(sendButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/Tin nhắn/), {
      target: {
        value: "x".repeat(2001)
      }
    });

    expect(screen.getByText("Tin nhắn tối đa 2000 ký tự.")).toBeInTheDocument();
    expect(sendButton).toBeDisabled();
    expect(onSend).not.toHaveBeenCalled();
  });

  it("submits valid message content and clears composer", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn(async () => true);
    render(<MessageComposer onSend={onSend} />);

    const textarea = screen.getByLabelText(/Tin nhắn/);
    await user.type(textarea, "  Em cần hỗ trợ bài học này  ");
    await user.click(screen.getByRole("button", { name: "Gửi tin nhắn" }));

    await waitFor(() => expect(onSend).toHaveBeenCalledWith("Em cần hỗ trợ bài học này"));
    expect(textarea).toHaveValue("");
  });

  it("validates ticket form before submit and trims valid payload", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => true);
    render(<TicketForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Tạo ticket" }));

    expect(screen.getByText("Tiêu đề cần từ 10 đến 200 ký tự.")).toBeInTheDocument();
    expect(screen.getByText("Mô tả cần ít nhất 20 ký tự.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Tiêu đề/), "  Không mở được video  ");
    await user.type(
      screen.getByLabelText(/Mô tả chi tiết/),
      "  Video bài học dừng ở màn hình loading sau khi tải lại trang.  "
    );
    await user.click(screen.getByRole("button", { name: "Tạo ticket" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        subject: "Không mở được video",
        description: "Video bài học dừng ở màn hình loading sau khi tải lại trang.",
        category: "technical"
      })
    );
  });

  it("renders notification actions and calls mark read", async () => {
    const user = userEvent.setup();
    const onMarkRead = vi.fn();
    const notifications: AppNotification[] = [
      {
        __typename: "Notification",
        _id: "notification_1",
        type: "message",
        title: "Tin nhắn mới",
        body: "Bạn có tin nhắn từ giảng viên.",
        ref_id: "message_1",
        ref_type: "message",
        is_read: false,
        read_at: null,
        created_at: "2026-06-24T01:00:00.000Z"
      }
    ];

    render(
      <MemoryRouter>
        <NotificationList
          notifications={notifications}
          resolveHref={() => "/learn/messages"}
          onMarkRead={onMarkRead}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Mở" })).toHaveAttribute("href", "/learn/messages");
    await user.click(screen.getByRole("button", { name: "Đã đọc" }));
    expect(onMarkRead).toHaveBeenCalledWith("notification_1");
  });

  it("confirms admin assignment workflow", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const onAssign = vi.fn(async () => undefined);
    const ticket: SupportTicket = {
      __typename: "SupportTicket",
      _id: "ticket_1",
      created_by: learnerUser,
      subject: "Không mở được video",
      description: "Video bài học dừng ở màn hình loading.",
      category: "technical",
      status: "open",
      priority: "medium",
      assigned_to: null,
      resolved_at: null,
      created_at: "2026-06-24T01:00:00.000Z",
      updated_at: "2026-06-24T01:00:00.000Z"
    };

    render(
      <TicketWorkflowActions
        ticket={ticket}
        currentAdminId={adminUser._id}
        adminOptions={[
          adminUser,
          {
            ...adminUser,
            _id: "admin_2",
            full_name: "Admin Two",
            email: "admin.two@example.test"
          }
        ]}
        onAssign={onAssign}
        onResolve={vi.fn()}
        onClose={vi.fn()}
      />
    );

    await user.selectOptions(screen.getByLabelText("Assignee"), "admin_2");
    await user.click(screen.getByRole("button", { name: "Assign ticket" }));

    await waitFor(() => expect(onAssign).toHaveBeenCalledWith("admin_2"));
  });
});
