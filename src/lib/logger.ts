/**
 * Logging & Request Tracking
 * Stage 5: Security & Observability
 */

import { v4 as uuidv4 } from 'uuid';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogContext {
  requestId?: string;
  userId?: string;
  ip?: string;
  method?: string;
  path?: string;
  userAgent?: string;
  [key: string]: any;
}

/**
 * Structured logger
 */
class Logger {
  private context: LogContext = {};

  constructor(context?: LogContext) {
    if (context) {
      this.context = context;
    }
  }

  private log(level: LogLevel, message: string, meta?: Record<string, any>) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...this.context,
      ...meta,
    };

    // In production, send to logging service (DataDog, CloudWatch, etc.)
    // For now, structured console logging
    if (level === 'error') {
      console.error(JSON.stringify(logEntry));
    } else if (level === 'warn') {
      console.warn(JSON.stringify(logEntry));
    } else {
      console.log(JSON.stringify(logEntry));
    }
  }

  debug(message: string, meta?: Record<string, any>) {
    this.log('debug', message, meta);
  }

  info(message: string, meta?: Record<string, any>) {
    this.log('info', message, meta);
  }

  warn(message: string, meta?: Record<string, any>) {
    this.log('warn', message, meta);
  }

  error(message: string, meta?: Record<string, any>) {
    this.log('error', message, meta);
  }

  /**
   * Create child logger with additional context
   */
  child(context: LogContext): Logger {
    return new Logger({ ...this.context, ...context });
  }
}

/**
 * Generate unique request ID
 */
export function generateRequestId(): string {
  return uuidv4();
}

/**
 * Create logger instance with context
 */
export function createLogger(context?: LogContext): Logger {
  return new Logger(context);
}

/**
 * Global logger instance (use with caution, prefer contextual loggers)
 */
export const logger = createLogger();

/**
 * Log access (API request)
 */
export function logAccess(context: {
  requestId: string;
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  userId?: string;
  ip?: string;
  userAgent?: string;
}) {
  logger.info('API_REQUEST', {
    requestId: context.requestId,
    method: context.method,
    path: context.path,
    statusCode: context.statusCode,
    duration: `${context.duration}ms`,
    userId: context.userId,
    ip: context.ip,
    userAgent: context.userAgent,
  });
}

/**
 * Log job lifecycle events
 */
export function logJob(event: 'created' | 'started' | 'completed' | 'failed' | 'retried', context: {
  jobId: string;
  fileId?: string;
  tool?: string;
  userId?: string;
  error?: string;
  retryCount?: number;
  duration?: number;
}) {
  logger.info(`JOB_${event.toUpperCase()}`, context);
}

/**
 * Log sensitive actions (already in audit.ts, but add structured logging)
 */
export function logSensitiveAction(action: string, context: {
  userId?: string;
  resourceId?: string;
  ip?: string;
  metadata?: Record<string, any>;
}) {
  logger.warn('SENSITIVE_ACTION', {
    action,
    ...context,
  });
}

/**
 * Log rate limit hits
 */
export function logRateLimit(context: {
  identifier: string;
  limit: string;
  ip?: string;
  userId?: string;
}) {
  logger.warn('RATE_LIMIT_HIT', context);
}

/**
 * Log authentication events
 */
export function logAuth(event: 'login_success' | 'login_failed' | 'logout' | 'register', context: {
  userId?: string;
  email?: string;
  ip?: string;
  reason?: string;
}) {
  logger.info(`AUTH_${event.toUpperCase()}`, context);
}
