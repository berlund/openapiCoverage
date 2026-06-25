import { table } from "table";
import { generateCoverageRecords } from "../CoverageRecord";
import { OpenApiPath } from "../model/OpenApi";
import { ReportOptions } from "../model/Options";
import { ReportGenerator } from "./ReportGenerator";

export class TableReport implements ReportGenerator{
   
  public getName(){ return 'table'};

  public generate(coverage: {[path: string]: OpenApiPath}, options?: ReportOptions): string {
    const records = generateCoverageRecords(coverage);
    const { showZeroCounts = false } = options ?? {};
    const data = [['Path', 'Method', 'Status', 'Count']];

    records.forEach((record) => {
      if (showZeroCounts || record.count > 0) {
        const countStr = record.count === 0 ? `\x1b[31m${record.count}\x1b[0m` : record.count.toString();
        data.push([record.path, record.method, record.status, countStr]);
      }
    });

    const totalCount = records.reduce((acc, current) => acc + current.count, 0);
    const endpointsHit = records.reduce((acc, current) => current.count > 0 ? acc + 1 : acc + 0, 0);
    const totalEnpoints = records.length;
    let coverageText = '0';
    if (totalEnpoints > 0) {
      coverageText = `${(endpointsHit / totalEnpoints * 100.0).toFixed(2)}% (${endpointsHit} of ${totalEnpoints})`
    }

    const stats = `Total request count: ${totalCount}\nEndpoints covered: ${coverageText}`

    return `${table(data)}\n${stats}`;
   }
}