import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { ReportFormat } from './model/Options';

/**
 * Create a directory in the system's temporary folder.
 * @param dirName - The name of the directory to create.
 * @returns The path of the created directory.
 */
export function getOrCreateTempDirectory(): string {
  const tempDir = os.tmpdir();
  const coverageTempDir = path.join(tempDir, 'openapicoverage');

  if (!fs.existsSync(coverageTempDir)) {
    fs.mkdirSync(coverageTempDir);
  }

  return coverageTempDir;
}

export function createTemporaryRandomFilePath(dirName: string): string {
  const coverageTempFile = getOrCreateTempDirectory()
  const filename = generateRandomString(16);
  return path.join(coverageTempFile, `${filename}.json`);
}

export function writeOutput(data: string, outputPath: string, format: ReportFormat){
  if(!fs.existsSync(outputPath)){
    throw new Error(`Specified path for coverage report does not exist: ${outputPath}`);
  }
  const filePath = path.join(outputPath, `openapicoverage.${format}`);
  fs.writeFileSync(filePath, data, 'utf-8');
}

function generateRandomString(length: number): string {
  const characters = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters[randomIndex];
  }
  return result;
}