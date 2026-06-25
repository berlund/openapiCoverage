import deepmerge = require("deepmerge");
import { OpenApiPath } from "./model/OpenApi";

function isNumberObject(obj: any){
  return Object.values(obj).every(v => typeof v === 'number')
}


function sumMerge(target: any, source: any){
  
  if(isNumberObject(target) && isNumberObject(source)){
   const result = {...target};
   Object.keys(source).forEach(sourceKey => {
    result[sourceKey] = result[sourceKey] ? result[sourceKey] + source[sourceKey] : source[sourceKey]
   })
   return result;
  }

  return deepmerge(target, source, { customMerge: key => sumMerge });
};

export function mergeCoverage(coverageData: {[path: string]: OpenApiPath}[]){
  return coverageData.reduce((acc, doc) => deepmerge(acc, doc, { customMerge: key => sumMerge }), {});
}