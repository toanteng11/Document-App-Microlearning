import { useMutation } from "@apollo/client/react";
import { useNavigate } from "react-router-dom";
import { CREATE_PAYMENT_SESSION_MUTATION } from "../graphql/mutations/paymentSession";
import { getApiErrorMessage } from "../graphql/errorMap";
import { Button } from "../shared/components/Button";

const DEMO_PAID_COURSE_ID = "course_demo_paid_001";

type CreatePaymentSessionData = {
  createPaymentSession: {
    _id: string;
    amount: number;
    currency: string;
    status: string;
    expires_at: string;
    course: {
      title: string;
    };
  };
};

type CreatePaymentSessionVars = {
  courseId: string;
};

export function MockPaymentDemoPage() {
  const navigate = useNavigate();
  const [createPaymentSession, createState] = useMutation<
    CreatePaymentSessionData,
    CreatePaymentSessionVars
  >(CREATE_PAYMENT_SESSION_MUTATION);

  async function handleCreateSession() {
    const result = await createPaymentSession({
      variables: {
        courseId: DEMO_PAID_COURSE_ID
      }
    });
    const sessionId = result.data?.createPaymentSession._id;

    if (sessionId) {
      navigate(`/payments/${sessionId}`);
    }
  }

  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">BA sync demo</p>
      <h1>Mock paid course enrollment</h1>
      <p className="lede">
        This dev-only page creates a payment session for the BA mock checkout flow. The real entry
        point will be the Course Detail enroll CTA.
      </p>

      {createState.error ? (
        <p className="inline-alert">{getApiErrorMessage()}</p>
      ) : null}

      <div className="action-row">
        <Button disabled={createState.loading} onClick={() => void handleCreateSession()}>
          {createState.loading ? "Creating session" : "Create checkout session"}
        </Button>
      </div>
    </section>
  );
}
