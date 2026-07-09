import { useMutation, useQuery } from "@apollo/client/react";
import * as React from "react";
import { Link, useParams } from "react-router-dom";
import type { Enrollment } from "../features/enrollment/enrollment.types";
import type { PaymentResult, PaymentSession } from "../features/payment/payment.types";
import {
  formatMoney,
  formatRemainingPaymentTime,
  getRemainingPaymentMs
} from "../features/payment/paymentTimer";
import { CONFIRM_PAYMENT_SESSION_MUTATION } from "../graphql/mutations/paymentSession";
import { GET_PAYMENT_SESSION_QUERY } from "../graphql/queries/paymentSession";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

type GetPaymentSessionData = {
  getPaymentSession: PaymentSession | null;
};

type GetPaymentSessionVars = {
  id: string;
};

type ConfirmPaymentSessionData = {
  confirmPaymentSession: PaymentResult;
};

type ConfirmPaymentSessionVars = {
  id: string;
};

export function PaymentCheckoutPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const now = useNow();
  const { data, loading, error, refetch } = useQuery<GetPaymentSessionData, GetPaymentSessionVars>(
    GET_PAYMENT_SESSION_QUERY,
    {
      variables: {
        id: sessionId ?? ""
      },
      skip: !sessionId,
      fetchPolicy: "network-only"
    }
  );
  const [confirmPayment, confirmState] = useMutation<
    ConfirmPaymentSessionData,
    ConfirmPaymentSessionVars
  >(CONFIRM_PAYMENT_SESSION_MUTATION);

  if (!sessionId) {
    return (
      <ErrorState
        title="Payment session is missing"
        description="The checkout URL does not include a payment session ID."
      />
    );
  }

  if (loading) {
    return <LoadingState title="Loading checkout" />;
  }

  if (error) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Checkout could not be loaded"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const session = confirmState.data?.confirmPaymentSession.session ?? data?.getPaymentSession;
  const enrollment =
    confirmState.data?.confirmPaymentSession.enrollment ?? session?.enrollment ?? null;

  if (!session) {
    return (
      <ErrorState
        title="Payment session not found"
        description="Create a new checkout session from the course detail page."
      />
    );
  }

  const remainingMs = getRemainingPaymentMs(session.expires_at, now);
  const isExpired =
    session.status === "expired" || (session.status === "pending" && remainingMs <= 0);
  const isPaid = session.status === "paid";
  const isCancelled = session.status === "cancelled";

  async function handleConfirmPayment() {
    if (!session || session.status !== "pending" || isExpired) {
      return;
    }

    try {
      await confirmPayment({
        variables: {
          id: session._id
        }
      });
    } catch (_error) {
      await refetch();
    }
  }

  return (
    <section className="surface-panel surface-panel--wide checkout-panel">
      <p className="eyebrow">Mock payment checkout</p>
      <div className="checkout-header">
        <div>
          <h1>{isPaid ? "Payment successful" : "Complete your mock payment"}</h1>
          <p className="lede">{session.course.title}</p>
        </div>
        <span className={`status-pill status-pill--${session.status}`}>{session.status}</span>
      </div>

      <dl className="definition-list">
        <div>
          <dt>Course</dt>
          <dd>{session.course.title}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{formatMoney(session.amount, session.currency)}</dd>
        </div>
        <div>
          <dt>Time left</dt>
          <dd>{isPaid ? "Paid" : isExpired ? "Expired" : formatRemainingPaymentTime(remainingMs)}</dd>
        </div>
      </dl>

      {confirmState.error ? (
        <p className="inline-alert">{extractAppError(confirmState.error).message}</p>
      ) : null}

      <PaymentStatePanel
        session={session}
        enrollment={enrollment}
        isExpired={isExpired}
        isCancelled={isCancelled}
      />

      <p className="form-footer">
        This is a simulated MVP payment. The system does not connect to a bank or real payment
        provider.
      </p>

      <div className="action-row">
        <Button
          disabled={isPaid || isExpired || isCancelled || confirmState.loading}
          onClick={() => void handleConfirmPayment()}
        >
          {confirmState.loading ? "Processing" : "Pay demo now"}
        </Button>
        {enrollment ? (
          <Button variant="secondary" asChild>
            <Link to={`/learn/enrollments/${enrollment._id}/progress`}>Continue learning</Link>
          </Button>
        ) : (
          <Button variant="secondary" asChild>
            <Link to={`/courses/${session.course._id}`}>Back to course</Link>
          </Button>
        )}
      </div>
    </section>
  );
}

function PaymentStatePanel({
  session,
  enrollment,
  isExpired,
  isCancelled
}: {
  session: PaymentSession;
  enrollment: Enrollment | null;
  isExpired: boolean;
  isCancelled: boolean;
}) {
  if (session.status === "paid" && enrollment) {
    return (
      <div className="success-box">
        <strong>Enrollment granted</strong>
        <span>
          You now have access to {session.course.title}. Progress starts at{" "}
          {Math.round(enrollment.progress_percent)}%.
        </span>
      </div>
    );
  }

  if (isExpired) {
    return (
      <div className="success-box success-box--muted">
        <strong>Session expired</strong>
        <span>Return to the course detail page and create a new mock checkout session.</span>
      </div>
    );
  }

  if (isCancelled) {
    return (
      <div className="success-box success-box--muted">
        <strong>Session cancelled</strong>
        <span>This checkout session cannot be paid. Create a new session from the course page.</span>
      </div>
    );
  }

  return (
    <div className="success-box success-box--muted">
      <strong>Ready to simulate payment</strong>
      <span>Click the payment button to mark this session as paid and grant course access.</span>
    </div>
  );
}

function useNow(): number {
  const [now, setNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return now;
}
