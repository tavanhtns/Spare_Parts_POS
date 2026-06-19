import type { APIGatewayProxyHandler } from 'aws-lambda';
import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const date = event.queryStringParameters?.date ?? new Date().toISOString().slice(0, 10);

    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: 'GSI1',
        KeyConditionExpression: 'GSI1PK = :gsi1pk',
        ExpressionAttributeValues: { ':gsi1pk': `SALE#DATE#${date}` },
      })
    );

    const sales = (result.Items?.map((i) => i.Data) ?? []).filter(
      (s: any) => s.tenantId === auth.tenantId && s.status === 'COMPLETED'
    );

    const totalAmount = sales.reduce((s: number, sale: any) => s + (sale.total ?? 0), 0);
    const totalCost = sales.reduce((s: number, sale: any) =>
      s + (sale.items ?? []).reduce((ss: number, i: any) => ss + (i.costPrice ?? 0) * i.qty, 0), 0
    );

    // Top products by qty sold
    const productMap = new Map<string, { name: string; qty: number; amount: number }>();
    for (const sale of sales as any[]) {
      for (const item of sale.items ?? []) {
        const prev = productMap.get(item.sku) ?? { name: item.name, qty: 0, amount: 0 };
        productMap.set(item.sku, {
          name: item.name,
          qty: prev.qty + item.qty,
          amount: prev.amount + item.lineTotal,
        });
      }
    }

    const topProducts = [...productMap.entries()]
      .map(([sku, v]) => ({ sku, ...v }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10);

    return ok({
      date,
      totalSales: sales.length,
      totalAmount,
      totalCost,
      grossProfit: totalAmount - totalCost,
      avgSaleAmount: sales.length > 0 ? totalAmount / sales.length : 0,
      topProducts,
    });
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    return serverError(e);
  }
};
