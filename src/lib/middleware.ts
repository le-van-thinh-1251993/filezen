/**
 * API Middleware: Logging, Security Headers, CORS
 * Stage 5: Security & Observability
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateRequestId, logAccess, createLogger } from './logger';

/**
 * Standardized error response format
 */
export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
  requestId: string;
}

/**
 * Create standardized error response
 */
export function createErrorResponse(
  code: string,
  message: string,
  status: number,
  requestId: string,
  details?: any
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        details,
      },
      requestId,
    },
    { status }
  );
}

/**
 * Extract request context
 */
export function getRequestContext(req: NextRequest) {
  const requestId = req.headers.get('x-request-id') || generateRequestId();
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
  const userAgent = req.headers.get('user-agent') || 'unknown';
  const method = req.method;
  const path = req.nextUrl.pathname;

  return { requestId, ip, userAgent, method, path };
}

/**
 * Add security headers to response
 */
export function addSecurityHeaders<T>(res: NextResponse<T>): NextResponse<T> {
  // Prevent clickjacking
  res.headers.set('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  res.headers.set('X-Content-Type-Options', 'nosniff');

  // XSS protection (legacy, but still good to have)
  res.headers.set('X-XSS-Protection', '1; mode=block');

  // Referrer policy
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // HTTPS only (HSTS) - enable in production
  if (process.env.NODE_ENV === 'production') {
    res.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Content Security Policy (restrictive, adjust as needed)
  res.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none';"
  );

  // Permissions Policy (formerly Feature-Policy)
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  return res;
}

/**
 * CORS configuration
 */
const ALLOWED_ORIGINS =
  process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:3000',
    'http://localhost:3001',
  ];

export function addCorsHeaders<T>(req: NextRequest, res: NextResponse<T>): NextResponse<T> {
  const origin = req.headers.get('origin');

  // Check if origin is allowed
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.headers.set('Access-Control-Allow-Origin', origin);
  } else if (process.env.NODE_ENV === 'development') {
    // Allow all origins in development
    res.headers.set('Access-Control-Allow-Origin', origin || '*');
  }

  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-Id');
  res.headers.set('Access-Control-Allow-Credentials', 'true');
  res.headers.set('Access-Control-Max-Age', '86400'); // 24 hours

  return res;
}

/**
 * Handle CORS preflight requests
 */
export function handleCorsPreFlight(req: NextRequest): NextResponse | null {
  if (req.method === 'OPTIONS') {
    const res = new NextResponse(null, { status: 204 });
    return addCorsHeaders(req, res);
  }
  return null;
}

/**
 * Logging middleware wrapper
 */
export async function withLogging<T>(
  req: NextRequest,
  handler: (req: NextRequest, context: { requestId: string; logger: ReturnType<typeof createLogger> }) => Promise<NextResponse<T>>
): Promise<NextResponse<T>> {
  const startTime = Date.now();
  const { requestId, ip, userAgent, method, path } = getRequestContext(req);

  // Create contextual logger
  const logger = createLogger({ requestId, ip, userAgent, method, path });

  try {
    logger.info('Request started');

    // Execute handler
    let res = await handler(req, { requestId, logger });

    // Add security headers
    res = addSecurityHeaders(res);

    // Add CORS headers
    res = addCorsHeaders(req, res);

    // Add request ID to response
    res.headers.set('X-Request-Id', requestId);

    const duration = Date.now() - startTime;

    // Log access
    logAccess({
      requestId,
      method,
      path,
      statusCode: res.status,
      duration,
      ip,
      userAgent,
    });

    return res;
  } catch (error: any) {
    const duration = Date.now() - startTime;

    logger.error('Request failed', {
      error: error.message,
      stack: error.stack,
    });

    // Log failed request
    logAccess({
      requestId,
      method,
      path,
      statusCode: 500,
      duration,
      ip,
      userAgent,
    });

    // Return standardized error
    return createErrorResponse(
      'INTERNAL_ERROR',
      'An unexpected error occurred',
      500,
      requestId
    ) as NextResponse<T>;
  }
}

/**
 * Validate HTTPS in production
 */
export function requireHttps(req: NextRequest): NextResponse | null {
  if (process.env.NODE_ENV === 'production') {
    const proto = req.headers.get('x-forwarded-proto');
    if (proto !== 'https') {
      return NextResponse.json(
        { error: { code: 'HTTPS_REQUIRED', message: 'HTTPS is required' }, requestId: generateRequestId() },
        { status: 400 }
      );
    }
  }
  return null;
}
