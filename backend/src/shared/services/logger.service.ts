import winston from 'winston';
import path from 'path';
import { config } from '../../config';

const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

winston.addColors(logColors);

const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  config.nodeEnv === 'development'
    ? winston.format.colorize()
    : winston.format.uncolorize(),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(metadata).length > 0) {
      msg += ` ${JSON.stringify(metadata)}`;
    }
    return msg;
  })
);

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: config.nodeEnv === 'development' ? format : undefined,
  }),
];

if (config.nodeEnv !== 'development') {
  transports.push(
    new winston.transports.File({ 
      filename: path.join(__dirname, '../../logs/error.log'), 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: path.join(__dirname, '../../logs/combined.log') 
    })
  );
}

export const logger = winston.createLogger({
  level: config.logging.level,
  levels: logLevels,
  format,
  transports,
  exitOnError: false,
});

export class Logger {
  private context: string;

  constructor(context: string) {
    this.context = context;
  }

  error(message: string, meta?: any): void {
    logger.error(`[${this.context}] ${message}`, meta);
  }

  warn(message: string, meta?: any): void {
    logger.warn(`[${this.context}] ${message}`, meta);
  }

  info(message: string, meta?: any): void {
    logger.info(`[${this.context}] ${message}`, meta);
  }

  http(message: string, meta?: any): void {
    logger.http(`[${this.context}] ${message}`, meta);
  }

  debug(message: string, meta?: any): void {
    logger.debug(`[${this.context}] ${message}`, meta);
  }
}

export function createLogger(context: string): Logger {
  return new Logger(context);
}
