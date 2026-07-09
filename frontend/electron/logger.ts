import * as fs from 'fs';
import * as path from 'path';

const LOG_DIR = path.resolve(__dirname, '../../logs/frontend');
const LOG_FILE = path.join(LOG_DIR, 'electron.log');

// Crea la directory se non esiste
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function timestamp(): string {
  return new Date().toISOString();
}

function formatMessage(level: string, ...args: unknown[]): string {
  const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
  return `${timestamp()} [${level.toUpperCase()}] ${msg}\n`;
}

function writeToFile(message: string): void {
  fs.appendFileSync(LOG_FILE, message);
}

export const logger = {
  info(...args: unknown[]): void {
    const msg = formatMessage('INFO', ...args);
    process.stdout.write(msg);
    writeToFile(msg);
  },
  warn(...args: unknown[]): void {
    const msg = formatMessage('WARN', ...args);
    process.stderr.write(msg);
    writeToFile(msg);
  },
  error(...args: unknown[]): void {
    const msg = formatMessage('ERROR', ...args);
    process.stderr.write(msg);
    writeToFile(msg);
  },
  debug(...args: unknown[]): void {
    const msg = formatMessage('DEBUG', ...args);
    process.stdout.write(msg);
    writeToFile(msg);
  },
};
