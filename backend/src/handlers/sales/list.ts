import type { APIGatewayProxyHandler } from 'aws-lambda';
import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const { date, cursor, limit = '50' } = event.queryStringParameters ?? {};

    const today = date ?? new Date().toISOString().slice(0, 10);

    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: 'GSI1',
        KeyConditionExpression: 'GSI1PK = :gsi1pk',
        FilterExpression: '#Data.#tenantId = :tenantId',
        ExpressionAttributeNames: { '#Data': 'Data', '#tenantId': 'tenantId' },
        ExpressionAttributeValues: {
          ':gsi1pk': `SALE#DATE#${today}`,
          ':tenantId': auth.tenantId,
        },
        ScanIndexForward: false,
        Limit: parseInt(limit, 10),
        ExclusiveStartKey: cursor
          ? JSON.parse(Buffer.from(cursor, 'base64').toString('utf-8'))
          : undefined,
      })
    );

    const items = result.Items?.map((i) => i.Data) ?? [];
    const nextCursor = result.LastEvaluatedKey
      ? Buffer.from(JSON.stringify(result.LastEvaluatedKey)).toString('base64')
      : undefined;

    return ok({ items, nextCursor, date: today });
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    return serverError(e);
  }
};
