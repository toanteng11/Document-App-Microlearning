import { Component, type ErrorInfo, type PropsWithChildren } from "react";
import { ErrorState } from "./ErrorState";

type AppErrorBoundaryProps = PropsWithChildren<{
  resetKey?: string;
  title?: string;
  description?: string;
  onError?: (error: Error, info: ErrorInfo) => void;
}>;

type AppErrorBoundaryState = {
  hasError: boolean;
};

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false
  };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return {
      hasError: true
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  componentDidUpdate(previousProps: AppErrorBoundaryProps): void {
    if (this.state.hasError && previousProps.resetKey !== this.props.resetKey) {
      this.setState({
        hasError: false
      });
    }
  }

  private handleRetry = () => {
    this.setState({
      hasError: false
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title={this.props.title ?? "Something went wrong"}
          description={
            this.props.description ??
            "The screen could not be rendered safely. Please retry or return home."
          }
          actionLabel="Try again"
          onAction={this.handleRetry}
          secondaryActionLabel="Go home"
          secondaryActionHref="/"
        />
      );
    }

    return this.props.children;
  }
}
