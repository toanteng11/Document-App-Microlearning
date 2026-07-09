import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TicketForm } from "../features/tickets/components/TicketForm";
import type {
  CreateSupportTicketInput,
  SupportTicket
} from "../features/tickets/ticket.types";
import type { TicketFieldErrors } from "../features/tickets/ticket.validation";
import { CREATE_SUPPORT_TICKET_MUTATION } from "../graphql/mutations/tickets";
import { extractAppError } from "../shared/lib/formErrors";

type SupportTicketCreatePageProps = {
  title?: string;
  successPath?: string;
};

function isTicketField(value: string | undefined): value is keyof CreateSupportTicketInput {
  return value === "subject" || value === "description" || value === "category";
}

export function SupportTicketCreatePage({
  title = "Tạo ticket hỗ trợ",
  successPath = "/support/my"
}: SupportTicketCreatePageProps) {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<TicketFieldErrors>({});
  const [createSupportTicket, createState] = useMutation<
    { createSupportTicket: SupportTicket },
    { input: CreateSupportTicketInput }
  >(CREATE_SUPPORT_TICKET_MUTATION);

  async function handleSubmit(input: CreateSupportTicketInput) {
    setFormError(null);
    setFieldErrors({});

    try {
      await createSupportTicket({
        variables: {
          input
        }
      });
      navigate(successPath);
      return true;
    } catch (error) {
      const appError = extractAppError(error);

      if (isTicketField(appError.field)) {
        setFieldErrors({
          [appError.field]: appError.message
        });
      } else {
        setFormError(appError.message);
      }

      return false;
    }
  }

  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Support</p>
      <h1>{title}</h1>
      <p className="lede">Gửi yêu cầu hỗ trợ cho admin khi gặp lỗi kỹ thuật, nội dung hoặc tài khoản.</p>
      <TicketForm
        isSubmitting={createState.loading}
        serverError={formError}
        serverFieldErrors={fieldErrors}
        onSubmit={handleSubmit}
      />
    </section>
  );
}

export function SupportNewPage() {
  return <SupportTicketCreatePage />;
}

export function InstructorSupportNewPage() {
  return (
    <SupportTicketCreatePage
      title="Tạo ticket hỗ trợ giảng viên"
      successPath="/support/my"
    />
  );
}
