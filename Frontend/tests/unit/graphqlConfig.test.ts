import { describe, expect, it } from "vitest";
import { graphqlConfig } from "../../src/graphql/client";

describe("graphqlConfig", () => {
  it("reads the GraphQL URL from Vite env or local fallback", () => {
    expect(graphqlConfig.graphqlUrl).toContain("/graphql");
  });
});
