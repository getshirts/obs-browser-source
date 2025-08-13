import { z } from 'zod';
import { PurchaseAlert, AlertItem } from '../../shared/types';

export const AlertItemSchema = z.object({
  product_id: z.number(),
  sku: z.string(),
  product_name: z.string(),
  product_url: z.string().url(),
  motive_name: z.string(),
  variant: z.object({
    image_url: z.string().url(),
    size: z.string(),
    color: z.string(),
    base_product_id: z.string(),
  }),
  qty: z.number().positive(),
  price: z.number().positive(),
  commission: z.number().positive(),
});

export const PurchaseAlertSchema = z.object({
  event: z.literal('purchase_alert'),
  triggered_at: z.string(),
  order_id: z.number(),
  customer_handle: z.string(),
  customer_message: z.string().optional(),
  items: z.array(AlertItemSchema).min(1),
});

export type ValidatedPurchaseAlert = z.infer<typeof PurchaseAlertSchema>;

export function validateAlert(data: unknown): PurchaseAlert {
  return PurchaseAlertSchema.parse(data);
}
