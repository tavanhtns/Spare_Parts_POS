import type { APIGatewayProxyHandler } from 'aws-lambda';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { created, error, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';
import { CreateProductSchema } from '../../schemas/product.schema';
import { logger } from '../../lib/logger';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);

    const parsed = CreateProductSchema.safeParse(JSON.parse(event.body ?? '{}'));
    if (!parsed.success) {
      return error('VALIDATION_ERROR', parsed.error.errors.map((e) => e.message).join(', '));
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    const product = {
      sku: input.sku,
      tenantId: auth.tenantId,
      name: input.name,
      nameEn: input.nameEn,
      brand: input.brand,
      categoryId: input.categoryId,
      unit: input.unit,
      barcode: input.barcode,
      compatibleModels: input.compatibleModels,
      costPrice: input.costPrice,
      salePrice: input.salePrice,
      minStock: input.minStock,
      currentStock: 0,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `TENANT#${auth.tenantId}`,
          SK: `PRODUCT#${input.sku}`,
          GSI1PK: `CATEGORY#${input.categoryId}`,
          GSI1SK: `PRODUCT#${input.sku}`,
          ...(input.barcode ? {
            GSI2PK: `BARCODE#${input.barcode}`,
            GSI2SK: `PRODUCT#${input.sku}`,
          } : {}),
          Type: 'PRODUCT',
          Data: product,
          CreatedAt: now,
          UpdatedAt: now,
        },
        ConditionExpression: 'attribute_not_exists(PK)',
      })
    );

    return created(product);
  } catch (e: unknown) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    if ((e as any)?.name === 'ConditionalCheckFailedException') {
      return error('DUPLICATE_SKU', `SKU already exists`);
    }
    logger.error(e, 'create-product error');
    return serverError(e);
  }
};
