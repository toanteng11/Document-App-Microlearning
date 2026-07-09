import { type FormEvent, useState } from "react";
import { FormAlert } from "../../auth/components/FormAlert";
import { Button } from "../../../shared/components/Button";
import { FormField } from "../../../shared/components/FormField";
import type { CreateSupportTicketInput, TicketCategory } from "../ticket.types";
import { ticketCategories, ticketCategoryLabels } from "../ticket.types";
import type { TicketFieldErrors } from "../ticket.validation";
import { validateTicketForm } from "../ticket.validation";

type TicketFormProps = {
  isSubmitting?: boolean;
  serverError?: string | null;
  serverFieldErrors?: TicketFieldErrors;
  onSubmit: (input: CreateSupportTicketInput) => Promise<boolean>;
};

const initialValues: CreateSupportTicketInput = {
  subject: "",
  description: "",
  category: "technical"
};

export function TicketForm({
  isSubmitting = false,
  serverError,
  serverFieldErrors = {},
  onSubmit
}: TicketFormProps) {
  const [values, setValues] = useState<CreateSupportTicketInput>(initialValues);
  const [localErrors, setLocalErrors] = useState<TicketFieldErrors>({});
  const errors = {
    ...localErrors,
    ...serverFieldErrors
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateTicketForm(values);

    setLocalErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const didCreate = await onSubmit({
      subject: values.subject.trim(),
      description: values.description.trim(),
      category: values.category
    });

    if (didCreate) {
      setValues(initialValues);
      setLocalErrors({});
    }
  }

  return (
    <form className="stack-form" onSubmit={handleSubmit}>
      <section className="success-box success-box--muted">
        <strong>Lưu ý bảo mật</strong>
        <span>Không nhập mật khẩu, token, số thẻ, mã OTP hoặc thông tin ngân hàng riêng tư.</span>
      </section>
      {serverError ? <FormAlert>{serverError}</FormAlert> : null}
      <label className="form-field" htmlFor="ticket-category">
        <span>Nhóm hỗ trợ</span>
        <select
          id="ticket-category"
          value={values.category}
          aria-invalid={Boolean(errors.category)}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              category: event.target.value as TicketCategory
            }))
          }
        >
          {ticketCategories.map((category) => (
            <option key={category} value={category}>
              {ticketCategoryLabels[category]}
            </option>
          ))}
        </select>
        <span className="field-error">{errors.category ?? ""}</span>
      </label>
      <FormField
        label="Tiêu đề"
        name="subject"
        value={values.subject}
        error={errors.subject}
        maxLength={200}
        onChange={(event) =>
          setValues((current) => ({
            ...current,
            subject: event.target.value
          }))
        }
      />
      <FormField
        label="Mô tả chi tiết"
        name="description"
        value={values.description}
        error={errors.description}
        multiline
        onChange={(event) =>
          setValues((current) => ({
            ...current,
            description: event.target.value
          }))
        }
      />
      <div className="form-actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Đang gửi" : "Tạo ticket"}
        </Button>
      </div>
    </form>
  );
}
