'use server';
/**
 * @fileOverview Generates a brief description of an invoice based on extracted data.
 *
 * - generateInvoiceDescriptionFromImage - A function that generates the invoice description.
 * - GenerateInvoiceDescriptionFromImageInput - The input type for the generateInvoiceDescriptionFromImage function.
 * - GenerateInvoiceDescriptionFromImageOutput - The return type for the generateInvoiceDescriptionFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInvoiceDescriptionFromImageInputSchema = z.object({
  invoice_number: z.string().nullable().describe('The invoice number.'),
  invoice_date: z.string().nullable().describe('The invoice date.'),
  vendor_name: z.string().nullable().describe('The vendor name.'),
  total_amount: z.number().nullable().describe('The total amount of the invoice.'),
  currency: z.string().nullable().describe('The currency of the invoice.'),
});

export type GenerateInvoiceDescriptionFromImageInput = z.infer<typeof GenerateInvoiceDescriptionFromImageInputSchema>;

const GenerateInvoiceDescriptionFromImageOutputSchema = z.object({
  description: z.string().describe('A brief description of the invoice.'),
});

export type GenerateInvoiceDescriptionFromImageOutput = z.infer<typeof GenerateInvoiceDescriptionFromImageOutputSchema>;

export async function generateInvoiceDescriptionFromImage(input: GenerateInvoiceDescriptionFromImageInput): Promise<GenerateInvoiceDescriptionFromImageOutput> {
  return generateInvoiceDescriptionFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInvoiceDescriptionFromImagePrompt',
  input: {schema: GenerateInvoiceDescriptionFromImageInputSchema},
  output: {schema: GenerateInvoiceDescriptionFromImageOutputSchema},
  prompt: `You are an AI assistant that summarizes invoices.

  Create a concise description (under 20 words) of the invoice, including key details such as vendor, invoice number, date, and total amount.
  If any values are null, do not include them in the description.

  Vendor: {{vendor_name}}
  Invoice Number: {{invoice_number}}
  Invoice Date: {{invoice_date}}
  Total Amount: {{total_amount}} {{currency}}
  `,
});

const generateInvoiceDescriptionFromImageFlow = ai.defineFlow(
  {
    name: 'generateInvoiceDescriptionFromImageFlow',
    inputSchema: GenerateInvoiceDescriptionFromImageInputSchema,
    outputSchema: GenerateInvoiceDescriptionFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
