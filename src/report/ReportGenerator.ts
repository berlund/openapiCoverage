import { OpenApiPath } from "../model/OpenApi";
import { ReportFormat, ReportOptions } from "../model/Options";
import { HtmlReport } from "./Html";
import { JsonReport } from "./Json";
import { TableReport } from "./Table";

export interface ReportGenerator {
  getName(): string;

  generate(coverage: { [path: string]: OpenApiPath }, options?: ReportOptions): string;

}

export function getGeneratorMap() {
  const reportGenerators: ReportGenerator[] = [new HtmlReport(), new JsonReport(), new TableReport()];
  const mappings: [string, ReportGenerator][] = reportGenerators.map(g => { return [g.getName(), g] })
  return new Map<string, ReportGenerator>(mappings);
}