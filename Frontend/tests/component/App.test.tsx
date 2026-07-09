import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/app/App";

describe("App", () => {
  it("renders the public shell", async () => {
    render(<App />);

    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Microlearning App" }, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Dev health" })).toBeInTheDocument();
  });
});
