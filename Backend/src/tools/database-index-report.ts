import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { getExpectedDatabaseIndexReport } from "../modules/ops/database-index-report.service";

const report = getExpectedDatabaseIndexReport();
const outputPath = process.argv[2] ? resolve(process.cwd(), process.argv[2]) : null;

if (outputPath) {
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(
    JSON.stringify(
      {
        status: "ok",
        outputPath,
        modelCount: report.modelCount
      },
      null,
      2
    )
  );
} else {
  console.log(JSON.stringify(report, null, 2));
}
