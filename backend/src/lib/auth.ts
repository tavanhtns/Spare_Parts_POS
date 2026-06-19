import type { APIGatewayProxyEvent } from 'aws-lambda';

export interface AuthContext {
  userId: string;
  tenantId: string;
  email: string;
  role: string;
}

export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function extractAuth(event: APIGatewayProxyEvent): AuthContext {
  const claims = event.requestContext?.authorizer?.claims as Record<string, string> | undefined;

  if (!claims?.sub) {
    throw new AppError('UNAUTHORIZED', 'Missing auth token', 401);
  }

  const tenantId = claims['custom:tenantId'];
  if (!tenantId) {
    throw new AppError('UNAUTHORIZED', 'Missing tenant', 401);
  }

  return {
    userId: claims.sub,
    tenantId,
    email: claims.email ?? '',
    role: claims['custom:role'] ?? 'CASHIER',
  };
}

export function requireRole(auth: AuthContext, ...roles: string[]): void {
  if (!roles.includes(auth.role)) {
    throw new AppError('FORBIDDEN', 'Insufficient permissions', 403);
  }
}
