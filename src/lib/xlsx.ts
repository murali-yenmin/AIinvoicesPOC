'use client';

import * as xlsx from 'xlsx';
import type { Invoice } from './invoice-schema';

// We only need the fields that will be in the excel sheet.
type FlatInvoice = Omit<Invoice, 'line_items'>;

export function exportAllToExcel(invoices: Invoice[]) {
  const dataToExport: FlatInvoice[] = invoices.map(invoice => ({
    invoice_number: invoice.invoice_number,
    invoice_date: invoice.invoice_date,
    vendor_name: invoice.vendor_name,
    vendor_address: invoice.vendor_address,
    vendor_gst: invoice.vendor_gst,
    buyer_name: invoice.buyer_name,
    buyer_gst: invoice.buyer_gst,
    currency: invoice.currency,
    taxable_amount: invoice.taxable_amount,
    tax_amount: invoice.tax_amount,
    total_amount: invoice.total_amount,
  }));

  const worksheet = xlsx.utils.json_to_sheet(dataToExport);

  // Adjust column widths
  worksheet['!cols'] = [
    { wch: 20 }, // invoice_number
    { wch: 15 }, // invoice_date
    { wch: 25 }, // vendor_name
    { wch: 40 }, // vendor_address
    { wch: 20 }, // vendor_gst
    { wch: 25 }, // buyer_name
    { wch: 20 }, // buyer_gst
    { wch: 10 }, // currency
    { wch: 15 }, // taxable_amount
    { wch: 15 }, // tax_amount
    { wch: 15 }, // total_amount
  ];

  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'All Invoices');

  xlsx.writeFile(
    workbook,
    `All-Invoices-Export.xlsx`
  );
}
