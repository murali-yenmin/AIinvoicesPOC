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
  const mockData: Invoice = {
    invoice_number: 'INV-2024-00123',
    invoice_date: '2024-07-26',
    vendor_name: 'Stark Industries',
    vendor_address: '10880 Malibu Point, 90265, Malibu, CA',
    vendor_gst: '27AABCU9603R1ZM',
    buyer_name: 'Wayne Enterprises',
    buyer_gst: '29AAGCB3619P1ZJ',
    taxable_amount: 1500.0,
    tax_amount: 270.0,
    total_amount: 1770.0,
    currency: 'USD',
    line_items: [
      {
        description: 'Repulsor Tech Consulting',
        quantity: 10,
        rate: 100.0,
        amount: 1000.0,
      },
      {
        description: 'Vibranium Shield Polish',
        quantity: 5,
        rate: 100.0,
        amount: 500.0,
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
