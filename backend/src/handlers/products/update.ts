import type { APIGatewayProxyHandler } from 'aws-lambda';
import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, notFound, error, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';
import { UpdateProductSchema } from '../../schemas/product.schema';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const { sku } = event.pathParameters ?? {};
    if (!sku) return notFound('Product');

    const parsed = UpdateProductSchema.safeParse(JSON.parse(event.body ?? '{}'));
    if (!parsed.success) {
      return error('VALIDATION_ERROR', parsed.error.errors.map((e) => e.message).join(', '));
    }

    const updates = parsed.data;
    const now = new Date().toISOString();

    const setExprs: string[] = ['#updatedAt = :updatedAt'];
    const attrNames: Record<string, string> = { '#updatedAt': 'UpdatedAt' };
    const attrValues: Record<string, unknown> = { ':updatedAt': now };

    Object.entries(updates).forEach(([k, v]) => {
      setExprs.push(`#Data.#${k} = :${k}`);
      attrNames[`#${k}`] = k;
      attrValues[`:${k}`] = v;
    });
    attrNames['#Data'] = 'Data';

    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { PK: `TENANT#${auth.tenantId}`, SK: `PRODUCT#${sku}` },
        UpdateExpression: `SET ${setExprs.join(', ')}`,
        ExpressionAttributeNames: attrNames,
        ExpressionAttributeValues: attrValues,
        ConditionExpression: 'attribute_exists(PK)',
      })
    );

    return ok({ sku, ...updates, updatedAt: now });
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
