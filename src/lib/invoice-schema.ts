import { z } from 'zod';

export const lineItemSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  quantity: z.coerce.number().positive('Quantity must be positive.'),
  rate: z.coerce.number().positive('Rate must be positive.'),
  amount: z.coerce.number().positive('Amount must be positive.'),
});

export const invoiceSchema = z.object({
  invoice_number: z.string().min(1, 'Invoice number is required.'),
  invoice_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format (YYYY-MM-DD).',
  }),
  vendor_name: z.string().min(1, 'Vendor name is required.'),
  vendor_address: z.string().min(1, 'Vendor address is required.'),
  vendor_gst: z.string().optional().default(''),
  buyer_name: z.string().min(1, 'Buyer name is required.'),
  buyer_gst: z.string().optional().default(''),
  taxable_amount: z.coerce.number().nonnegative('Must be non-negative.'),
  tax_amount: z.coerce.number().nonnegative('Must be non-negative.'),
  total_amount: z.coerce.number().positive('Total must be positive.'),
  currency: z.string().length(3, 'Must be 3 letters.'),
  line_items: z.array(lineItemSchema),
});

export type Invoice = z.infer<typeof invoiceSchema>;
export type LineItem = z.infer<typeof lineItemSchema>;
