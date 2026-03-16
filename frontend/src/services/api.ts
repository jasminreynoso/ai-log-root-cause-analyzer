import axios from "axios";
import { IncidentsResponse, RootCauseResponse } from "../types/incident";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL,
  timeout: 10000
});

export type ApiResult<T> = {
  data: T;
  error?: string;
  usedFallback?: boolean;
};

export const demoIncidents: IncidentsResponse = {
  incidents: [
    {
      incident_id: 0,
      occurrence_count: 18,
      top_error: "database connection timeout",
      services: ["auth"],
      start_time: "2026-01-01 10:01:12",
      end_time: "2026-01-01 10:06:12"
    },
    {
      incident_id: 1,
      occurrence_count: 9,
      top_error: "payment service unavailable",
      services: ["payments"],
      start_time: "2026-01-01 10:02:16",
      end_time: "2026-01-01 10:08:04"
    },
    {
      incident_id: 2,
      occurrence_count: 5,
      top_error: "cache eviction storm detected",
      services: ["orders"],
      start_time: "2026-01-01 10:03:02",
      end_time: "2026-01-01 10:04:43"
    },
    {
      incident_id: 3,
      occurrence_count: 11,
      top_error: "rate limit exceeded on upstream API",
      services: ["billing", "notifications"],
      start_time: "2026-01-01 10:04:22",
      end_time: "2026-01-01 10:10:12"
    }
  ],
  repeated_errors: [
    "database connection timeout",
    "payment service unavailable",
    "rate limit exceeded on upstream API"
  ],
  frequency_spikes: [
    "auth spike at 2026-01-01 10:02:00 count=7",
    "billing spike at 2026-01-01 10:06:00 count=5"
  ]
};

export const demoRootCause: RootCauseResponse = {
  incident_id: 0,
  likely_root_cause:
    "Authentication service is unable to establish stable database connections during peak traffic.",
  recommended_next_step: "Review DB connection pool limits and recent auth service deploys."
};

export async function getHealth(): Promise<ApiResult<{ status: string }>> {
  try {
    const { data } = await api.get("/health");
    return { data };
  } catch (error) {
    return { data: { status: "unknown" }, error: "Unable to reach backend", usedFallback: true };
  }
}

export async function uploadLogs(file: File): Promise<ApiResult<{ ingested: number }>> {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const { data } = await api.post("/upload_logs", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return { data };
  } catch (error) {
    return {
      data: { ingested: 0 },
      error: "Upload failed. Please verify the backend is running.",
      usedFallback: true
    };
  }
}

export async function getIncidents(): Promise<ApiResult<IncidentsResponse>> {
  try {
    const { data } = await api.get<IncidentsResponse>("/incidents");
    return { data };
  } catch (error) {
    return {
      data: demoIncidents,
      error: "Failed to load incidents. Showing sample data.",
      usedFallback: true
    };
  }
}

export async function getRootCause(incidentId: number): Promise<ApiResult<RootCauseResponse>> {
  try {
    const { data } = await api.get<RootCauseResponse>(`/root_cause/${incidentId}`);
    return { data };
  } catch (error) {
    return {
      data: { ...demoRootCause, incident_id: incidentId },
      error: "Root cause service unavailable. Showing sample analysis.",
      usedFallback: true
    };
  }
}
