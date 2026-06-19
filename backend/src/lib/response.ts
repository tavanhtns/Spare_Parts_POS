import type { APIGatewayProxyResult } from 'aws-lambda';

const HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
};

export function ok<T>(data: T, meta?: Record<string, unknown>): APIGatewayProxyResult {
  return {
    statusCode: 200,
    headers: HEADERS,
    body: JSON.stringify({ ok: true, data, ...(meta ? { meta } : {}) }),
  };
}

export function created<T>(data: T): APIGatewayProxyResult {
  return {
    statusCode: 201,
    headers: HEADERS,
    body: JSON.stringify({ ok: true, data }),
  };
}

export function error(code: string, message: string, statusCode = 400): APIGatewayProxyResult {
  return {
    statusCode,
    headers: HEADERS,
    body: JSON.stringify({ ok: false, error: { code, message } }),
  };
}

export function notFound(resource = 'Resource'): APIGatewayProxyResult {
  return error(`${resource.toUpperCase()}_NOT_FOUND`, `${resource} not found`, 404);
}

export function unauthorized(): APIGatewayProxyResult {
  return error('UNAUTHORIZED', 'Unauthorized', 401);
}

export function serverError(e: unknown): APIGatewayProxyResult {
  const msg = e instanceof Error ? e.message : 'Internal server error';
  return error('INTERNAL_ERROR', msg, 500);
}
