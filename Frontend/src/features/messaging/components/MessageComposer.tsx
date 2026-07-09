import { type FormEvent, useState } from "react";
import { Button } from "../../../shared/components/Button";
import { MESSAGE_CONTENT_MAX_LENGTH, validateMessageContent } from "../messaging.validation";

type MessageComposerProps = {
  disabled?: boolean;
  isSubmitting?: boolean;
  serverError?: string | null;
  onSend: (content: string) => Promise<boolean>;
};

export function MessageComposer({
  disabled = false,
  isSubmitting = false,
  serverError,
  onSend
}: MessageComposerProps) {
  const [content, setContent] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const validationError = validateMessageContent(content);
  const visibleValidationError =
    content.trim().length > 0 && validationError ? validationError : localError;
  const isNearLimit = content.length >= MESSAGE_CONTENT_MAX_LENGTH - 120;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextError = validateMessageContent(content);

    if (nextError) {
      setLocalError(nextError);
      return;
    }

    setLocalError(null);
    const didSend = await onSend(content.trim());

    if (didSend) {
      setContent("");
    }
  }

  return (
    <form className="message-composer" onSubmit={handleSubmit}>
      <label className="form-field" htmlFor="message-content">
        <span>Tin nhắn</span>
        <textarea
          id="message-content"
          value={content}
          disabled={disabled || isSubmitting}
          aria-invalid={Boolean(localError || serverError)}
          onChange={(event) => setContent(event.target.value)}
        />
        <span className={isNearLimit ? "field-error" : "field-hint"}>
          {content.length}/{MESSAGE_CONTENT_MAX_LENGTH}
        </span>
      </label>
      {visibleValidationError || serverError ? (
        <p className="inline-alert">{visibleValidationError ?? serverError}</p>
      ) : null}
      <div className="form-actions">
        <Button type="submit" disabled={disabled || isSubmitting || Boolean(validationError)}>
          {isSubmitting ? "Đang gửi" : "Gửi tin nhắn"}
        </Button>
      </div>
    </form>
  );
}
