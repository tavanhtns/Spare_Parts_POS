import type { APIGatewayProxyHandler } from 'aws-lambda';
import { TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { created, error, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';
import { CreateSaleSchema } from '../../schemas/sale.schema';
import { logger } from '../../lib/logger';
import { randomUUID } from 'crypto';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);

    const parsed = CreateSaleSchema.safeParse(JSON.parse(event.body ?? '{}'));
    if (!parsed.success) {
      return error('VALIDATION_ERROR', parsed.error.errors.map((e) => e.message).join(', '));
    }

    const input = parsed.data;
    const saleId = randomUUID();
    const now = new Date().toISOString();
    const dateStr = now.slice(0, 10);

    // Calculate totals
    const itemsWithTotal = input.items.map((item) => {
      const discountVal = item.discountType === 'PERCENT'
        ? item.unitPrice * item.qty * (item.discount / 100)
        : item.discount;
      return { ...item, lineTotal: item.unitPrice * item.qty - discountVal };
    });

    const subtotal = itemsWithTotal.reduce((s, i) => s + i.lineTotal, 0);
    const discountVal = input.discountType === 'PERCENT'
      ? subtotal * (input.discountAmount / 100)
      : input.discountAmount;
    const afterDiscount = Math.max(0, subtotal - discountVal);
    const vatAmount = input.vatEnabled ? afterDiscount * (input.vatRate / 100) : 0;
    const total = afterDiscount + vatAmount;

    const saleNo = `INV-${dateStr.replace(/-/g, '')}-${saleId.slice(0, 6).toUpperCase()}`;

    const saleData = {
      saleId,
      tenantId: auth.tenantId,
      saleNo,
      status: 'COMPLETED',
      customerId: input.customerId,
      items: itemsWithTotal,
      subtotal,
      discountAmount: discountVal,
      vatAmount,
      vatRate: input.vatRate,
      total,
      paymentMethod: input.paymentMethod,
      paidAmount: input.paidAmount,
      changeAmount: Math.max(0, input.paidAmount - total),
      note: input.note,
      cashierId: auth.userId,
      cashierName: auth.email,
      createdAt: now,
      updatedAt: now,
    };

    // Transactional write: sale record + stock deductions
    const transactItems = [
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `TENANT#${auth.tenantId}`,
            SK: `SALE#${now}#${saleId}`,
            GSI1PK: `SALE#DATE#${dateStr}`,
            GSI1SK: now,
            Type: 'SALE',
            Data: saleData,
            CreatedAt: now,
            UpdatedAt: now,
          },
        },
      },
      // Store individual items
      ...itemsWithTotal.map((item) => ({
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `SALE#${saleId}`,
            SK: `ITEM#${item.sku}`,
            Type: 'SALE_ITEM',
            Data: item,
            CreatedAt: now,
            UpdatedAt: now,
          },
        },
      })),
      // Deduct stock for each item
      ...input.items.map((item) => ({
        Update: {
          TableName: TABLE_NAME,
          Key: { PK: `TENANT#${auth.tenantId}`, SK: `PRODUCT#${item.sku}` },
          UpdateExpression: 'SET #Data.#stock = #Data.#stock - :qty, UpdatedAt = :now',
          ExpressionAttributeNames: { '#Data': 'Data', '#stock': 'currentStock' },
          ExpressionAttributeValues: { ':qty': item.qty, ':now': now, ':min': 0 },
          ConditionExpression: '#Data.#stock >= :qty AND #Data.#stock > :min',
        },
      })),
    ];

    await docClient.send(new TransactWriteCommand({ TransactItems: transactItems }));

    return created(saleData);
  } catch (e: unknown) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    if ((e as any)?.name === 'TransactionCanceledException') {
      return error('INSUFFICIENT_STOCK', 'One or more items have insufficient stock');
    }
    logger.error(e, 'create-sale error');
    return serverError(e);
  }
};
