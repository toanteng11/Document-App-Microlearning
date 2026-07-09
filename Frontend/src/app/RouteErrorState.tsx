import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { ErrorState } from "../shared/components/ErrorState";

function getRouteErrorCopy(error: unknown) {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return {
        title: "Page not found",
        description: "The route does not exist or is no longer available."
      };
    }

    if (error.status === 403) {
      return {
        title: "Forbidden",
        description: "The current account cannot open this screen."
      };
    }

    return {
      title: `Route error ${error.status}`,
      description: error.statusText || "The route could not be loaded safely."
    };
  }

  return {
    title: "This route could not be loaded",
    description: "Please retry from the navigation or return home."
  };
}

export function RouteErrorState() {
  const error = useRouteError();
  const copy = getRouteErrorCopy(error);

  return (
    <ErrorState
      title={copy.title}
      description={copy.description}
      secondaryActionLabel="Go home"
      secondaryActionHref="/"
    />
  );
}
