'use server';

import { suggestCorrections as suggestCorrectionsFlow } from '@/ai/flows/suggest-corrections-for-invalid-data';
import type { Invoice } from '@/lib/invoice-schema';

// This is a mock function to simulate AI extraction.
// In a real application, this would call a Genkit flow that uses a multimodal model
// to extract structured data from the invoice image.
export async function extractInvoiceData(
  invoiceImage: string
): Promise<Invoice> {
  // Simulate network delay and processing time
  await new Promise((resolve) => setTimeout(resolve, 3000));

  // Return mock data that matches the Invoice schema
  // Make the mock data dynamic to better simulate processing different invoices.
  const randomId = Math.floor(Math.random() * 10000);
  const taxable = parseFloat((Math.random() * 2000 + 500).toFixed(2));
  const tax = parseFloat((taxable * 0.18).toFixed(2));
  const total = taxable + tax;

  const mockData: Invoice = {
    invoice_number: `INV-2024-${String(randomId).padStart(5, '0')}`,
    invoice_date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    vendor_name: 'Stark Industries',
    vendor_address: '10880 Malibu Point, 90265, Malibu, CA',
    vendor_gst: '27AABCU9603R1ZM',
    buyer_name: 'Wayne Enterprises',
    buyer_gst: '29AAGCB3619P1ZJ',
    taxable_amount: taxable,
    tax_amount: tax,
    total_amount: total,
    currency: 'USD',
    line_items: [
      {
        description: 'Repulsor Tech Consulting',
        quantity: 10,
        rate: parseFloat((taxable / 1.5 / 10).toFixed(2)),
        amount: parseFloat((taxable / 1.5).toFixed(2)),
      },
      {
        description: 'Vibranium Shield Polish',
        quantity: 5,
        rate: parseFloat((taxable / 3 / 5).toFixed(2)),
        amount: parseFloat((taxable / 3).toFixed(2)),
      },
    ],
  };

  // Simulate a random failure to demonstrate error handling
  if (Math.random() > 0.95) {
    throw new Error('AI extraction failed unexpectedly.');
  }

  return mockData;
}

export async function getFieldSuggestions(
  invoiceData: Record<string, any>,
  invoiceImage: string,
  validationErrors: string[]
) {
  try {
    const suggestions = await suggestCorrectionsFlow({
      invoiceData,
      invoiceImage,
      validationErrors,
    });
    return suggestions;
  } catch (error) {
    console.error('Error getting suggestions:', error);
    // Return a structured error to the client
    return { error: 'Failed to fetch AI suggestions.' };
  }
}
