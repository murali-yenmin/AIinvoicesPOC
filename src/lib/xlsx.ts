'use client';

import * as xlsx from 'xlsx';
import type { Invoice, LineItem } from './invoice-schema';

type FlatInvoice = Omit<Invoice, 'line_items'> & {
    line_item_description: string;
    line_item_quantity: number;
    line_item_rate: number;
    line_item_amount: number;
};

export function exportAllToExcel(invoices: Invoice[]) {
  const flattenedData: FlatInvoice[] = [];

  invoices.forEach(invoice => {
    if (invoice.line_items && invoice.line_items.length > 0) {
      invoice.line_items.forEach(item => {
        flattenedData.push({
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
          line_item_description: item.description,
          line_item_quantity: item.quantity,
          line_item_rate: item.rate,
          line_item_amount: item.amount,
        });
      });
    } else {
      // Add invoice even if it has no line items
      flattenedData.push({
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
        // Provide empty values for line item fields
        line_item_description: '',
        line_item_quantity: 0,
        line_item_rate: 0,
        line_item_amount: 0,
      });
    }
  });

  const worksheet = xlsx.utils.json_to_sheet(flattenedData);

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
    { wch: 40 }, // line_item_description
    { wch: 10 }, // line_item_quantity
    { wch: 15 }, // line_item_rate
    { wch: 15 }, // line_item_amount
  ];

  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'All Invoices');

  xlsx.writeFile(
    workbook,
    `All-Invoices-Export.xlsx`
  );
}
