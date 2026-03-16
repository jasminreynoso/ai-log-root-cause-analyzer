export type IncidentSummary = {
  incident_id: number;
  occurrence_count: number;
  top_error: string;
  services: string[];
  start_time: string;
  end_time: string;
};

export type IncidentsResponse = {
  incidents: IncidentSummary[];
  repeated_errors: string[];
  frequency_spikes: string[];
};

export type RootCauseResponse = {
  incident_id: number;
  likely_root_cause: string;
  recommended_next_step: string;
};

export type IncidentRow = {
  incident_id: number;
  service: string;
  error_pattern: string;
  occurrence_count: number;
  severity: string;
  severityClass: string;
  first_seen: string;
  last_seen: string;
  status: string;
};
