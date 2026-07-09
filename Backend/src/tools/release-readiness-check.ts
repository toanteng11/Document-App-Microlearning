import { env } from "../config/env";
import { evaluateReleaseReadiness } from "../modules/ops/release-readiness.service";

const report = evaluateReleaseReadiness({
  env,
  rawEnv: process.env
});

console.log(JSON.stringify(report, null, 2));

if (report.overallStatus === "fail") {
  process.exitCode = 1;
}
