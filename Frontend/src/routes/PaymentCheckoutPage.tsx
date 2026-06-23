import { useMutation, useQuery } from "@apollo/client/react";
import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { CONFIRM_PAYMENT_SESSION_MUTATION } from "../graphql/mutations/paymentSession";
import { GET_PAYMENT_SESSION_QUERY } from "../graphql/queries/paymentSession";
import { getApiErrorMessage } from "../graphql/errorMap";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";

type PaymentSessionStatus = "pending" | "paid" | "expired" | "cancelled";

type CourseSummary = {
  _id: string;
  title: string;
  price: number;
  currency: string;
};

type EnrollmentSummary = {
  _id: string;
  course_id: string;
  learner_id: string;
  status: string;
  progress_percent: number;
};

type PaymentSession = {
  _id: string;
  course_id: string;
  learner_id: string;
  amount: number;
  currency: string;
  status: PaymentSessionStatus;
  expires_at: string;
  paid_at: string | null;
  course: CourseSummary;
  enrollment: EnrollmentSummary | null;
};

type GetPaymentSessionData = {
  getPaymentSession: PaymentSession | null;
};

type GetPaymentSessionVars = {
  id: string;
};

type ConfirmPaymentSessionData = {
  confirmPaymentSession: {
    session: PaymentSession;
    enrollment: EnrollmentSummary;
  };
};

type ConfirmPaymentSessionVars = {
  id: string;
};

function formatMoney(amount: number, currency: string): string {
  return `${amount.toLocaleString("vi-VN")} ${currency}`;
}

function formatRemaining(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function extractApiErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("graphQLErrors" in error)) {
    return undefined;
  }

  const graphQLErrors = (
    error as {
      graphQLErrors?: Array<{
        extensions?: {
          code?: unknown;
        };
      }>;
    }
  ).graphQLErrors;
  const code = graphQLErrors?.[0]?.extensions?.code;

  return typeof code === "string" ? code : undefined;
}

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
    return (
      <ErrorState
        title="Checkout could not be loaded"
        description={getApiErrorMessage(extractApiErrorCode(error))}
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

  const remainingMs = new Date(session.expires_at).getTime() - now;
  const isExpired =
    session.status === "expired" || (session.status === "pending" && remainingMs <= 0);
  const isPaid = session.status === "paid";

  async function handleConfirmPayment() {
    if (!session || session.status !== "pending" || isExpired) {
      return;
    }

    await confirmPayment({
      variables: {
        id: session._id
      }
    });
  }

  return (
    <section className="surface-panel surface-panel--wide checkout-panel">
      <p className="eyebrow">Mock payment checkout</p>
      <div className="checkout-header">
        <div>
          <h1>{isPaid ? "Payment successful" : "Complete your enrollment"}</h1>
          <p className="lede">{session.course.title}</p>
        </div>
        <span className={`status-pill status-pill--${session.status}`}>{session.status}</span>
      </div>

      <dl className="definition-list">
        <div>
          <dt>Course ID</dt>
          <dd>{session.course_id}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{formatMoney(session.amount, session.currency)}</dd>
        </div>
        <div>
          <dt>Time left</dt>
          <dd>{isPaid ? "Paid" : formatRemaining(remainingMs)}</dd>
        </div>
      </dl>

      {confirmState.error ? (
        <p className="inline-alert">
          {getApiErrorMessage(extractApiErrorCode(confirmState.error))}
        </p>
      ) : null}

      {isPaid && enrollment ? (
        <div className="success-box">
          <strong>Enrollment granted</strong>
          <span>
            Enrollment {enrollment._id} is {enrollment.status}. Learner can access the course.
          </span>
        </div>
      ) : null}

      {isExpired ? (
        <div className="success-box success-box--muted">
          <strong>Session expired</strong>
          <span>Create a new checkout session from the course detail page.</span>
        </div>
      ) : null}

      <div className="action-row">
        <Button
          disabled={isPaid || isExpired || confirmState.loading}
          onClick={() => void handleConfirmPayment()}
        >
          {confirmState.loading ? "Processing" : "Pay now"}
        </Button>
        <Button variant="secondary" asChild>
          <Link to="/dev/payment-demo">New demo session</Link>
        </Button>
      </div>
    </section>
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
