import type { APIGatewayProxyHandler } from 'aws-lambda';
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, notFound, error, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';
import { z } from 'zod';

const Schema = z.object({
  name:     z.string().min(1).optional(),
  phone:    z.string().min(8).optional(),
  email:    z.string().optional(),
  gender:   z.enum(['male', 'female', 'company']).optional(),
  location: z.string().optional(),
  district: z.string().optional(),
  village:  z.string().optional(),
  photo:    z.string().optional(),
});

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const customerId = event.pathParameters?.id;
    if (!customerId) return error('VALIDATION_ERROR', 'Missing customer id');

    const parsed = Schema.safeParse(JSON.parse(event.body ?? '{}'));
    if (!parsed.success) return error('VALIDATION_ERROR', parsed.error.errors.map(e => e.message).join(', '));

    const now = new Date().toISOString();
    const pk = `TENANT#${auth.tenantId}`;
    const sk = `CUSTOMER#${customerId}`;

    const existing = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: { PK: pk, SK: sk } }));
    if (!existing.Item) return notFound('Customer');

    // Handle both flat (seed data) and Data-wrapped (created via API) formats
    const existingData = existing.Item.Data ?? existing.Item;
    const merged = { ...existingData, ...parsed.data, updatedAt: now };

    await docClient.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: { ...existing.Item, Data: merged, UpdatedAt: now },
    }));

    return ok(merged);
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    return serverError(e);
  }
};
