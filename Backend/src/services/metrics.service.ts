type MetricSnapshot = {
  service: "microlearning-api";
  uptime: number;
  requests: {
    total: number;
    errors: number;
  };
  upload: {
    accepted: number;
    rejected: number;
  };
  rateLimit: {
    rejected: number;
  };
};

type MetricState = Omit<MetricSnapshot, "service" | "uptime">;

const state: MetricState = {
  requests: {
    total: 0,
    errors: 0
  },
  upload: {
    accepted: 0,
    rejected: 0
  },
  rateLimit: {
    rejected: 0
  }
};

export function recordRequest(statusCode: number): void {
  state.requests.total += 1;

  if (statusCode >= 400) {
    state.requests.errors += 1;
  }
}

export function recordUploadAccepted(): void {
  state.upload.accepted += 1;
}

export function recordUploadRejected(): void {
  state.upload.rejected += 1;
}

export function recordRateLimitRejected(): void {
  state.rateLimit.rejected += 1;
}

export function getMetricsSnapshot(): MetricSnapshot {
  return {
    service: "microlearning-api",
    uptime: Math.round(process.uptime()),
    requests: {
      ...state.requests
    },
    upload: {
      ...state.upload
    },
    rateLimit: {
      ...state.rateLimit
    }
  };
}

export function resetMetricsForTests(): void {
  state.requests.total = 0;
  state.requests.errors = 0;
  state.upload.accepted = 0;
  state.upload.rejected = 0;
  state.rateLimit.rejected = 0;
}
