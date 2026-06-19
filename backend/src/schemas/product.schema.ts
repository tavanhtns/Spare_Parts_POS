import { z } from 'zod';

export const CreateProductSchema = z.object({
  sku: z.string().min(1).max(50).regex(/^[A-Z0-9_-]+$/, 'SKU must be uppercase alphanumeric'),
  name: z.string().min(1).max(200),
  nameEn: z.string().max(200).optional(),
  brand: z.string().min(1).max(100),
  categoryId: z.string().min(1),
  unit: z.string().min(1).max(20),
  barcode: z.string().max(50).optional(),
  compatibleModels: z.array(z.string()).optional(),
  costPrice: z.number().min(0),
  salePrice: z.number().min(0),
  minStock: z.number().int().min(0).default(5),
});

export const UpdateProductSchema = CreateProductSchema.omit({ sku: true }).partial();

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
