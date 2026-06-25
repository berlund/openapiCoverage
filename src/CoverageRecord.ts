import { OpenApiPath } from "./model/OpenApi";

export interface CoverageRecord {
  path: string;
  method: string;
  status: string;
  count: number;
}

export function generateCoverageRecords(coverage: { [path: string]: OpenApiPath }): CoverageRecord[] {
  const records: CoverageRecord[] = [];
  for (const [path, methods] of Object.entries(coverage)) {
    for (const [method, statuses] of Object.entries(methods)) {
      for (const [status, count] of Object.entries(statuses.responses)) {
        records.push({ path, method, status, count });
      }
    }
  }
  return records.sort((a, b) => {
    if (a.path !== b.path) return a.path.localeCompare(b.path);
    if (a.method !== b.method) return a.method.localeCompare(b.method);
    return a.status.localeCompare(b.status);
  });
}