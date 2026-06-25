import { OpenApiPath } from "../model/OpenApi";
import { ReportGenerator } from "./ReportGenerator";

export class JsonReport implements ReportGenerator{
   
  public getName(){ return 'json'};

  public generate(coverage: {[path: string]: OpenApiPath}): string {
    return JSON.stringify(coverage, null, 2)
   }
}