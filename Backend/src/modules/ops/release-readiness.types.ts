export type ReleaseReadinessStatus = "pass" | "warn" | "fail";
export type ReleaseReadinessSeverity = "P0" | "P1";

export type ReleaseReadinessCheck = {
  id: string;
  label: string;
  severity: ReleaseReadinessSeverity;
  status: ReleaseReadinessStatus;
  message: string;
};

export type ReleaseReadinessReport = {
  serviceName: string;
  environment: string;
  version: string;
  checkedAt: string;
  overallStatus: ReleaseReadinessStatus;
  summary: {
    pass: number;
    warn: number;
    fail: number;
  };
  checks: ReleaseReadinessCheck[];
};
