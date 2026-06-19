import { z } from 'zod';

export const SaleItemSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  unit: z.string().min(1),
  qty: z.number().int().min(1),
  unitPrice: z.number().min(0),
  discount: z.number().min(0).default(0),
  discountType: z.enum(['PERCENT', 'AMOUNT']).default('AMOUNT'),
});

export const CreateSaleSchema = z.object({
  customerId: z.string().optional(),
  items: z.array(SaleItemSchema).min(1, 'At least one item required'),
  discountAmount: z.number().min(0).default(0),
  discountType: z.enum(['PERCENT', 'AMOUNT']).default('AMOUNT'),
  paymentMethod: z.enum(['CASH', 'TRANSFER', 'QR', 'CARD']),
  paidAmount: z.number().min(0),
  vatRate: z.number().min(0).max(100).default(0),
  vatEnabled: z.boolean().default(false),
  note: z.string().max(500).optional(),
});

export type CreateSaleInput = z.infer<typeof CreateSaleSchema>;
