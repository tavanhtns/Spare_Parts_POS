import type { APIGatewayProxyHandler } from 'aws-lambda';
import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, notFound, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const { sku } = event.pathParameters ?? {};
    if (!sku) return notFound('Product');

    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { PK: `TENANT#${auth.tenantId}`, SK: `PRODUCT#${sku}` },
        UpdateExpression: 'SET #Data.#isActive = :inactive, UpdatedAt = :now',
        ExpressionAttributeNames: { '#Data': 'Data', '#isActive': 'isActive' },
        ExpressionAttributeValues: { ':inactive': false, ':now': new Date().toISOString() },
        ConditionExpression: 'attribute_exists(PK)',
      })
    );

    return ok({ sku, deleted: true });
  } catch (e: unknown) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    if ((e as any)?.name === 'ConditionalCheckFailedException') {
      return notFound('Product');
    }
    return serverError(e);
  }
};
