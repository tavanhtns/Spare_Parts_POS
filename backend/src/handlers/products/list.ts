import type { APIGatewayProxyHandler } from 'aws-lambda';
import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, serverError, unauthorized } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';
import { logger } from '../../lib/logger';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const { search, category, cursor, limit = '50' } = event.queryStringParameters ?? {};

    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
        FilterExpression: category
          ? 'categoryId = :cat AND isActive = :active'
          : 'isActive = :active',
        ExpressionAttributeValues: {
          ':pk': `TENANT#${auth.tenantId}`,
          ':prefix': 'PRODUCT#',
          ':active': true,
          ...(category ? { ':cat': category } : {}),
        },
        Limit: parseInt(limit, 10),
        ExclusiveStartKey: cursor
          ? JSON.parse(Buffer.from(cursor, 'base64').toString('utf-8'))
          : undefined,
      })
    );

    let items = result.Items?.map((i) => i.Data) ?? [];

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (p: any) =>
          p.name?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q)
      );
    }

    const nextCursor = result.LastEvaluatedKey
      ? Buffer.from(JSON.stringify(result.LastEvaluatedKey)).toString('base64')
      : undefined;

    return ok({ items, nextCursor });
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    logger.error(e, 'list-products error');
    return serverError(e);
  }
};
