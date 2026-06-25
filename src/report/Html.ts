import { CoverageRecord, generateCoverageRecords } from "../CoverageRecord";
import { OpenApiPath } from "../model/OpenApi";
import { ReportGenerator } from "./ReportGenerator";

export class HtmlReport implements ReportGenerator{
   
  public getName(){ return 'html'};

  public generate(coverage: {[path: string]: OpenApiPath}): string {
    const records = generateCoverageRecords(coverage);
    let html = `
    <html>
    <body>
    <table>
      <tr>
        <th>Path</th>
        <th>Method</th>
        <th>Status</th>
        <th>Count</th>
      </tr>`;

    records.forEach((record: CoverageRecord) => {
      const countStr = record.count === 0 ? `<span style="color: red;">${record.count}</span>` : record.count.toString();
      html += `<tr><td>${record.path}</td><td>${record.method}</td><td>${record.status}</td><td>${countStr}</td></tr>`;
    });

    html += '</table></body></html>';
    return html;
   }
}