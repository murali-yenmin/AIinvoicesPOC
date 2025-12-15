'use server';

import { suggestCorrections as suggestCorrectionsFlow } from '@/ai/flows/suggest-corrections-for-invalid-data';
import type { Invoice } from '@/lib/invoice-schema';

const sampleVendors = [
  {
    name: 'Stark Industries',
    address: '10880 Malibu Point, 90265, Malibu, CA',
    gst: '27AABCU9603R1ZM',
  },
  {
    name: 'Wayne Enterprises',
    address: '1007 Mountain Drive, Gotham City, NJ',
    gst: '29AAGCB3619P1ZJ',
  },
  {
    name: 'Cyberdyne Systems',
    address: '18144 El Camino Real, Sunnyvale, CA',
    gst: '33AAAAA0000A1Z5',
  },
  {
    name: 'Oscorp',
    address: '161 W. 61st Street, New York, NY',
    gst: '36AAFCO5555B1Z5',
  },
];

const sampleBuyers = [
  {
    name: 'Globex Corporation',
    gst: '24AACCG1234F1Z5',
  },
  {
    name: 'Acme Corporation',
    gst: '21AABCA4321B1Z4',
  },
  {
    name: 'Soylent Corporation',
    gst: '30ACCCG5432E1Z2',
  },
  {
    name: 'Tyrell Corporation',
    gst: '22ABBTC9876G1Z3',
  },
];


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
  const vendor = sampleVendors[Math.floor(Math.random() * sampleVendors.length)];
  const buyer = sampleBuyers[Math.floor(Math.random() * sampleBuyers.length)];

  const mockData: Invoice = {
    invoice_number: `INV-2024-${String(randomId).padStart(5, '0')}`,
    invoice_date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    vendor_name: vendor.name,
    vendor_address: vendor.address,
    vendor_gst: vendor.gst,
    buyer_name: buyer.name,
    buyer_gst: buyer.gst,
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
