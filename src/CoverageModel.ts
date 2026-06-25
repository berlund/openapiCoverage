import { AxiosError, AxiosResponse } from 'axios';
import * as yaml from 'js-yaml';
import * as fs from 'fs';
import * as path from 'path';
import { getOrCreateTempDirectory, createTemporaryRandomFilePath, writeOutput } from './ReportFiles';
import { mergeCoverage } from './Merge';
import { OpenApiPath, OpenApiSpec } from './model/OpenApi';
import { ApiOptions, ReportOptions, ReportFormat } from './model/Options';
import { TableReport } from './report/Table';
import { getGeneratorMap } from './report/ReportGenerator';

class CoverageModel {
  private specs: OpenApiSpec[] = [];
  private coverage: { [path: string]: OpenApiPath } = {};
  private pathRegexList: { regex: RegExp, path: string }[] = [];
  private tempOutputFile: string;
  private debugEnabled: boolean;

  /**
   * Creates an instance of CoverageModel.
   * @param {Options} [options] optional options for configuration
   * @memberof CoverageModel
   */
  constructor(debug?: boolean) {
    this.debugEnabled = debug || false;
    this.tempOutputFile = createTemporaryRandomFilePath("openapicoverage");
  }

  /**
   * Registers a single OpenAPI specification in YAML format from the local file system.
   *
   * @param {string} specPath the path to the yaml file
   * @memberof OpenApiCoverage
   */
  public registerSpecFromYaml(specPath: string, options?: ApiOptions): void {
    const yamlDoc = fs.readFileSync(specPath, 'utf-8');
    const spec = yaml.load(yamlDoc);
    this.specs.push(spec as OpenApiSpec);
    this.initializeCoverage(spec as OpenApiSpec, options);
  }

  public async handleResponse(response: AxiosResponse): Promise<void> {
    const { method, url, baseURL } = response.config;
    const status = response.status.toString();
    this.debug('handle response', { method, url, baseURL })

    const normalizedPath = this.normalizePath(url, baseURL);
    const normalizedMethod = method!.toLowerCase();
    const matchedPath = this.matchPath(normalizedPath);

    this.debug('response matching', { normalizedPath, matchedPath, normalizedMethod, status })

    if (matchedPath && this.coverage[matchedPath] && this.coverage[matchedPath][normalizedMethod]) {
      if (this.coverage[matchedPath][normalizedMethod].responses[status] !== undefined) {
        this.debug('matched coverage')
        this.coverage[matchedPath][normalizedMethod].responses[status]++;
      }
    }
    this.writeCoverageToFile();
  }

  public async handleFailedResponse(error: AxiosError): Promise<void> {
    if (error.response) {
      return this.handleResponse(error.response)
    } else {
      console.warn('not a axios response');
    }

  }

  public static aggregateResults(options?: ReportOptions) {
    const { format = 'none', outputPath = process.cwd(), outputConsole = true } = options ?? {};

    if(format === 'none'){
      console.log('none report')
      return;
    }

    const tempDir = getOrCreateTempDirectory();
    const tempFiles = fs.readdirSync(tempDir);
    const jsonDocuments = tempFiles.map(file => {
      const content = fs.readFileSync(path.join(tempDir, file), 'utf-8');
      return JSON.parse(content);
    })

    const mergedCoverageResult: { [path: string]: OpenApiPath } = mergeCoverage(jsonDocuments);
    const generatorMap = getGeneratorMap();
    const reportGenerator = generatorMap.get(format);

    if (!reportGenerator) {
      throw new Error(`Invalid report format: ${format}`)
    }

    writeOutput(reportGenerator.generate(mergedCoverageResult, options), outputPath, format);

    if (outputConsole) {
      const tableReport = new TableReport().generate(mergedCoverageResult, options);
      console.log(tableReport)
    }

    this.resetResults();
  }

  public static resetResults() {
    const tempDir = getOrCreateTempDirectory();
    const tempFiles = fs.readdirSync(tempDir);
    tempFiles.forEach(file => {
      fs.rmSync(path.join(tempDir, file));
    })
  }
  private initializeCoverage(spec: OpenApiSpec, options?: ApiOptions): void {

    const { pathPrefix = '' } = options ?? {};
    for (const [path, pathEntry] of Object.entries(spec.paths)) {

      if (path === '/{proxy+}') {
        continue;
      }
      const regex = this.pathToRegex(pathPrefix + path);
      this.pathRegexList.push({ regex, path });
      if (!this.coverage[path]) {
        this.coverage[path] = {};
      }
      for (const [method, methodEntry] of Object.entries(pathEntry)) {
        if (!this.coverage[path][method]) {
          this.coverage[path][method] = { responses: {} };
        }
        for (const [status, _] of Object.entries(methodEntry.responses)) {
          if (!this.coverage[path][method].responses[status]) {
            this.coverage[path][method].responses[status] = 0;
          }
        }
      }
    }
  }

  private normalizePath(path?: string, baseURL?: string): string {
    const effectiveURL = baseURL ? `${baseURL}${path}` : path;
    if (!effectiveURL) {
      throw new Error('Response without url')
    }

    const url = new URL(effectiveURL);
    return url.pathname;
  }

  private writeCoverageToFile(): void {
    fs.writeFileSync(this.tempOutputFile, JSON.stringify(this.coverage, null, 2));
  }

  private pathToRegex(path: string): RegExp {
    const innerRegex = path.replace(/{[^}]+}/g, '[\\S]+').replace('/\//g', '\/');
    return new RegExp(`^${innerRegex}$`)
  }

  private matchPath(urlPath: string): string | null {
    for (const { regex, path } of this.pathRegexList) {
      this.debug(`matching ${urlPath} against ${regex}`)
      if (regex.test(urlPath)) {
        this.debug('matched')
        return path;
      }
    }
    return null;
  }

  private debug(msg: string, data?: object | number | string) {
    if (!this.debugEnabled) return;

    let dataString;
    if (data instanceof Object) {
      dataString = JSON.stringify(data)
    } else {
      dataString = data;
    }
    console.debug(`[debug] ${msg}${dataString ? `, ${dataString}` : ''}`)
  }
}

export default CoverageModel;
