export interface ServiceHealth {
  readonly status: "ok";
  readonly service: string;
  readonly contractVersion: 1;
}

export function createServiceHealth(service: string): ServiceHealth {
  if (!service.trim()) {
    throw new Error("service must be a non-empty string");
  }

  return {
    status: "ok",
    service,
    contractVersion: 1,
  };
}
