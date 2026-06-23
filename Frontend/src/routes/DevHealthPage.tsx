import { useQuery } from "@apollo/client/react";
import { SERVER_INFO_QUERY } from "../graphql/queries/serverInfo";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";

type ServerInfoResult = {
  serverInfo: {
    name: string;
    environment: string;
    requestId: string;
    time: string;
  };
};

export function DevHealthPage() {
  const { data, loading, error, refetch } = useQuery<ServerInfoResult>(SERVER_INFO_QUERY, {
    fetchPolicy: "network-only"
  });

  if (loading) {
    return <LoadingState title="Checking GraphQL" />;
  }

  if (error) {
    return (
      <ErrorState
        title="GraphQL is not reachable"
        description="Check that the backend is running at VITE_GRAPHQL_URL."
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <section className="surface-panel">
      <p className="eyebrow">GraphQL connectivity</p>
      <h1>Backend is reachable</h1>
      <dl className="definition-list">
        <div>
          <dt>Name</dt>
          <dd>{data?.serverInfo.name}</dd>
        </div>
        <div>
          <dt>Environment</dt>
          <dd>{data?.serverInfo.environment}</dd>
        </div>
        <div>
          <dt>Request ID</dt>
          <dd>{data?.serverInfo.requestId}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{data?.serverInfo.time}</dd>
        </div>
      </dl>
    </section>
  );
}
