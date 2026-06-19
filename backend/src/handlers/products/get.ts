import type { APIGatewayProxyHandler } from 'aws-lambda';
import { GetCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, notFound, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const { sku } = event.pathParameters ?? {};

    if (!sku) return notFound('Product');

    const result = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { PK: `TENANT#${auth.tenantId}`, SK: `PRODUCT#${sku}` },
      })
    );

    if (!result.Item) return notFound('Product');

    return ok(result.Item.Data);
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    return serverError(e);
  }
};
