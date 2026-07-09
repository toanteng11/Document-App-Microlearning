import { lazy, type ReactNode } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LazyRoute } from "../../src/app/lazyRoute";
import { AppErrorBoundary } from "../../src/shared/components/AppErrorBoundary";
import { ErrorState } from "../../src/shared/components/ErrorState";
import { LoadingState } from "../../src/shared/components/LoadingState";

function BrokenScreen(): ReactNode {
  throw new Error("boom");
}

describe("Sprint 8 frontend shell resilience", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a safe app error boundary fallback with retry and home actions", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    render(
      <MemoryRouter>
        <AppErrorBoundary>
          <BrokenScreen />
        </AppErrorBoundary>
      </MemoryRouter>
    );

    expect(await screen.findByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("renders an accessible route suspense fallback while a lazy route is loading", () => {
    const LazyPendingScreen = lazy(
      () =>
        new Promise<{ default: () => ReactNode }>(() => {
          // Keep the route pending so the fallback is observable.
        })
    );

    render(
      <MemoryRouter>
        <LazyRoute title="Loading lazy learner route">
          <LazyPendingScreen />
        </LazyRoute>
      </MemoryRouter>
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Loading lazy learner route" })).toBeInTheDocument();
  });

  it("renders the lazy route content after the chunk resolves", async () => {
    let resolveLazyScreen: ((value: { default: () => ReactNode }) => void) | undefined;
    const LazyResolvedScreen = lazy(
      () =>
        new Promise<{ default: () => ReactNode }>((resolve) => {
          resolveLazyScreen = resolve;
        })
    );

    render(
      <MemoryRouter>
        <LazyRoute title="Loading instructor route">
          <LazyResolvedScreen />
        </LazyRoute>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Loading instructor route" })).toBeInTheDocument();

    await act(async () => {
      resolveLazyScreen?.({
        default: () => <h1>Instructor route loaded</h1>
      });
    });

    expect(
      await screen.findByRole("heading", { name: "Instructor route loaded" })
    ).toBeInTheDocument();
  });

  it("announces loading and error states to assistive technology", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <MemoryRouter>
        <LoadingState title="Loading payment checkout" />
        <ErrorState
          title="Payment failed"
          description="The checkout screen could not be refreshed."
          actionLabel="Try again"
          onAction={onRetry}
          secondaryActionLabel="Go home"
          secondaryActionHref="/"
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
  });
});
