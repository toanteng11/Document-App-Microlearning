import { env } from "../config/env";

type SmokeProbe = {
  id: string;
  name: string;
  ok: boolean;
  statusCode: number | null;
  durationMs: number;
  message: string;
};

type SmokeProbeDefinition = {
  id: string;
  name: string;
  path: string;
  method: "GET" | "POST";
  body?: unknown;
  expectedStatusCodes: number[];
};

type RunReleaseSmokeSuiteInput = {
  baseUrl: string;
  fetchImpl?: typeof fetch;
};

const graphqlServerInfoBody = {
  query: /* GraphQL */ `
    query ReleaseSmokeServerInfo {
      serverInfo {
        name
        environment
        requestId
        time
        version
        commitSha
        buildTime
      }
    }
  `
};

const smokeProbeDefinitions: SmokeProbeDefinition[] = [
  {
    id: "HTTP-S8-01",
    name: "Health endpoint",
    method: "GET",
    path: "/health",
    expectedStatusCodes: [200]
  },
  {
    id: "HTTP-S8-02",
    name: "Readiness endpoint",
    method: "GET",
    path: "/ready",
    expectedStatusCodes: [200]
  },
  {
    id: "HTTP-S8-03",
    name: "Metrics endpoint",
    method: "GET",
    path: "/metrics",
    expectedStatusCodes: [200]
  },
  {
    id: "GQL-S8-01",
    name: "GraphQL serverInfo query",
    method: "POST",
    path: "/graphql",
    body: graphqlServerInfoBody,
    expectedStatusCodes: [200]
  }
];

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

async function runProbe(
  baseUrl: string,
  definition: SmokeProbeDefinition,
  fetchImpl: typeof fetch
): Promise<SmokeProbe> {
  const startedAt = performance.now();

  try {
    const response = await fetchImpl(`${baseUrl}${definition.path}`, {
      method: definition.method,
      headers:
        definition.method === "POST"
          ? {
              "content-type": "application/json"
            }
          : undefined,
      body: definition.body ? JSON.stringify(definition.body) : undefined
    });
    const durationMs = Math.round(performance.now() - startedAt);
    const ok = definition.expectedStatusCodes.includes(response.status);
    let message = ok ? "Probe returned the expected status code." : "Unexpected status code.";

    if (definition.id === "GQL-S8-01") {
      const payload = (await response.json()) as {
        data?: {
          serverInfo?: {
            name?: string;
          };
        };
        errors?: unknown[];
      };
      const graphQlOk = ok && payload.data?.serverInfo?.name === "microlearning-api" && !payload.errors;
      message = graphQlOk ? "GraphQL serverInfo is reachable." : "GraphQL serverInfo failed.";

      return {
        id: definition.id,
        name: definition.name,
        ok: graphQlOk,
        statusCode: response.status,
        durationMs,
        message
      };
    }

    return {
      id: definition.id,
      name: definition.name,
      ok,
      statusCode: response.status,
      durationMs,
      message
    };
  } catch (error) {
    return {
      id: definition.id,
      name: definition.name,
      ok: false,
      statusCode: null,
      durationMs: Math.round(performance.now() - startedAt),
      message: error instanceof Error ? error.message : "Unknown smoke probe error."
    };
  }
}

export async function runReleaseSmokeSuite(input: RunReleaseSmokeSuiteInput) {
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const fetchImpl = input.fetchImpl ?? fetch;
  const probes = await Promise.all(
    smokeProbeDefinitions.map((definition) => runProbe(baseUrl, definition, fetchImpl))
  );

  return {
    baseUrl,
    generatedAt: new Date().toISOString(),
    overallStatus: probes.every((probe) => probe.ok) ? "pass" : "fail",
    probes
  };
}

const shouldRunCli = require.main === module;

if (shouldRunCli) {
  const baseUrl = process.env.RELEASE_SMOKE_BASE_URL ?? env.API_BASE_URL;

  runReleaseSmokeSuite({ baseUrl })
    .then((report) => {
      console.log(JSON.stringify(report, null, 2));

      if (report.overallStatus === "fail") {
        process.exitCode = 1;
      }
    })
    .catch((error: unknown) => {
      console.error(error);
      process.exitCode = 1;
    });
}
