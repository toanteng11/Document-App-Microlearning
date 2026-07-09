import { connectDatabase, disconnectDatabase } from "../../config/db";
import { env } from "../../config/env";
import { AuditLogModel } from "../../models/AuditLog.model";
import { logger } from "../../shared/logger/logger";

type AuditRetentionMode = "dry-run";

type AuditRetentionSummary = {
  mode: AuditRetentionMode;
  retentionDays: number;
  cutoff: string;
  matched: number;
  deleted: 0;
};

function parseMode(argv: string[]): AuditRetentionMode {
  const modeArg = argv.find((arg) => arg.startsWith("--mode="));
  const mode = modeArg?.split("=")[1];

  if (mode && mode !== "dry-run") {
    throw new Error("Audit retention supports dry-run only in Sprint 7.");
  }

  return "dry-run";
}

export async function dryRunAuditRetention(): Promise<AuditRetentionSummary> {
  const cutoffDate = new Date(Date.now() - env.AUDIT_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const matched = await AuditLogModel.countDocuments({
    created_at: {
      $lte: cutoffDate
    }
  });

  return {
    mode: "dry-run",
    retentionDays: env.AUDIT_RETENTION_DAYS,
    cutoff: cutoffDate.toISOString(),
    matched,
    deleted: 0
  };
}

async function main(): Promise<void> {
  parseMode(process.argv.slice(2));
  const startedAt = Date.now();

  await connectDatabase();

  try {
    const summary = await dryRunAuditRetention();
    const output = {
      ...summary,
      durationMs: Date.now() - startedAt
    };

    logger.info(
      {
        jobName: "audit-retention",
        ...output
      },
      "audit retention dry-run completed"
    );
    process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  void main().catch(async (error) => {
    logger.fatal({ err: error }, "audit retention dry-run failed");
    await disconnectDatabase();
    process.exit(1);
  });
}
