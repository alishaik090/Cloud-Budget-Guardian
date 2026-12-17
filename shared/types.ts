export type CloudProvider = "AWS" | "Azure" | "Google Cloud";
export type ResourceStatus = "Active" | "Idle" | "Stopped";

export interface ApiError {
  error: {
    message: string;
    details?: unknown;
  };
}
