import type { APIGatewayProxyHandler } from 'aws-lambda';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { created, error, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';
import { z } from 'zod';
import { randomUUID } from 'crypto';

const Schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(8),
  email: z.string().email().optional(),
  address: z.string().optional(),
  taxId: z.string().optional(),
});

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const parsed = Schema.safeParse(JSON.parse(event.body ?? '{}'));
    if (!parsed.success) {
      return error('VALIDATION_ERROR', parsed.error.errors.map((e) => e.message).join(', '));
    }

    const input = parsed.data;
    const customerId = randomUUID();
    const now = new Date().toISOString();

    const customer = {
      customerId,
      tenantId: auth.tenantId,
      ...input,
      points: 0,
      totalPurchase: 0,
      purchaseCount: 0,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `TENANT#${auth.tenantId}`,
          SK: `CUSTOMER#${customerId}`,
          GSI1PK: `CUSTOMER#PHONE#${input.phone}`,
          GSI1SK: customerId,
          Type: 'CUSTOMER',
          Data: customer,
          CreatedAt: now,
          UpdatedAt: now,
        },
      })
    );

    return created(customer);
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    return serverError(e);
  }
};
