import type { APIGatewayProxyHandler } from 'aws-lambda';
import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../../lib/dynamo';
import { ok, error, serverError } from '../../lib/response';
import { extractAuth, AppError } from '../../lib/auth';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const auth = extractAuth(event);
    const { from, to } = event.queryStringParameters ?? {};

    if (!from || !to) {
      return error('VALIDATION_ERROR', 'from and to query params are required');
    }

    // Generate date range
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const dates: string[] = [];
    const cursor = new Date(fromDate);
    while (cursor <= toDate) {
      dates.push(cursor.toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }

    // Fetch sales for each date in parallel (capped at 30 days)
    const cappedDates = dates.slice(0, 30);
    const salesArrays = await Promise.all(
      cappedDates.map((date) =>
        docClient.send(
          new QueryCommand({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'GSI1PK = :gsi1pk',
            ExpressionAttributeValues: { ':gsi1pk': `SALE#DATE#${date}` },
          })
        ).then((r) =>
          (r.Items?.map((i) => i.Data) ?? []).filter(
            (s: any) => s.tenantId === auth.tenantId && s.status === 'COMPLETED'
          )
        )
      )
    );

    const allSales = salesArrays.flat() as any[];

    const totalAmount = allSales.reduce((s, sale) => s + (sale.total ?? 0), 0);
    const totalCost = allSales.reduce((s, sale) =>
      s + (sale.items ?? []).reduce((ss: number, i: any) => ss + (i.costPrice ?? 0) * i.qty, 0), 0
    );

    const byDay = cappedDates.map((date, idx) => ({
      date,
      amount: salesArrays[idx].reduce((s: number, sale: any) => s + (sale.total ?? 0), 0),
      count: salesArrays[idx].length,
    }));

    const paymentMap = new Map<string, { amount: number; count: number }>();
    for (const sale of allSales) {
      const method = sale.paymentMethod ?? 'CASH';
      const prev = paymentMap.get(method) ?? { amount: 0, count: 0 };
      paymentMap.set(method, { amount: prev.amount + (sale.total ?? 0), count: prev.count + 1 });
    }

    return ok({
      from,
      to,
      totalSales: allSales.length,
      totalAmount,
      totalCost,
      grossProfit: totalAmount - totalCost,
      byDay,
      byPaymentMethod: [...paymentMap.entries()].map(([method, v]) => ({ method, ...v })),
    });
  } catch (e) {
    if (e instanceof AppError) {
      return { statusCode: e.statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: { code: e.code, message: e.message } }) };
    }
    return serverError(e);
  }
};
