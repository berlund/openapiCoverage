export type ReportFormat = 'html' | 'json' | 'table' | 'none';

/**
 * OpenApi Coverage report options for printing coverage report to the console
 * @typedef {Object} ReportOptions
 * @property {string} showZeroCounts - Include paths that where not covered, i.e. have a count of zero
 */
export type ReportOptions = {
  showZeroCounts?: boolean;
  format: ReportFormat;
  outputPath?: string;
  outputConsole?: boolean;
}

/**
 * OpenApi Coverage options for the specification to use
 * @typedef {Object} ReportOptions
 * @property {string} pathPrefix - Include a path prefix when matching API calls agains the specification. Useful when the beginning of path is contained in the server, not in the path's element.
 */
export type ApiOptions = {
  pathPrefix?: string
}