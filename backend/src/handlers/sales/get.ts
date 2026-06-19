import type { APIGatewayProxyHandler } from 'aws-lambda';
import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, notFound, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const { saleId } = event.pathParameters ?? {};
    if (!saleId) return notFound('Sale');

    const [saleResult, itemsResult] = await Promise.all([
      docClient.send(
        new QueryCommand({
          TableName: TABLE_NAME,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
          FilterExpression: '#Data.#saleId = :saleId AND #Data.#tenantId = :tenantId',
          ExpressionAttributeNames: { '#Data': 'Data', '#saleId': 'saleId', '#tenantId': 'tenantId' },
          ExpressionAttributeValues: {
            ':pk': `TENANT#${auth.tenantId}`,
            ':prefix': 'SALE#',
            ':saleId': saleId,
            ':tenantId': auth.tenantId,
          },
          Limit: 1,
        })
      ),
      docClient.send(
        new QueryCommand({
          TableName: TABLE_NAME,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
          ExpressionAttributeValues: {
            ':pk': `SALE#${saleId}`,
            ':prefix': 'ITEM#',
          },
        })
      ),
    ]);

    const sale = saleResult.Items?.[0]?.Data;
    if (!sale) return notFound('Sale');

    const items = itemsResult.Items?.map((i) => i.Data) ?? [];

    return ok({ ...sale, items });
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    return serverError(e);
  }
};
