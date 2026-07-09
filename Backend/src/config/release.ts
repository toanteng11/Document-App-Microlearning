export type ReleaseMetadata = {
  name: string;
  version: string;
  commitSha: string | null;
  buildTime: string | null;
};

const serviceName = "microlearning-api";
const fallbackVersion = "0.1.0";

function readFirst(source: NodeJS.ProcessEnv, keys: string[]): string | null {
  for (const key of keys) {
    const value = source[key]?.trim();

    if (value) {
      return value;
    }
  }

  return null;
}

function normalizeCommitSha(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const hexOnly = value.replace(/[^a-fA-F0-9]/g, "");
  return (hexOnly || value).slice(0, 12);
}

function normalizeBuildTime(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    return null;
  }

  return new Date(timestamp).toISOString();
}

export function getReleaseMetadata(source: NodeJS.ProcessEnv = process.env): ReleaseMetadata {
  const version = readFirst(source, ["RELEASE_VERSION", "npm_package_version"]) ?? fallbackVersion;
  const commitSha = normalizeCommitSha(
    readFirst(source, [
      "RELEASE_COMMIT_SHA",
      "COMMIT_SHA",
      "GIT_COMMIT",
      "VERCEL_GIT_COMMIT_SHA"
    ])
  );
  const buildTime = normalizeBuildTime(readFirst(source, ["RELEASE_BUILD_TIME", "BUILD_TIME"]));

  return {
    name: serviceName,
    version,
    commitSha,
    buildTime
  };
}
