'use client';

import * as xlsx from 'xlsx';
import type { Invoice } from './invoice-schema';

export function exportToExcel(invoiceData: Invoice) {
  const mainDetails = [
    { Key: 'Invoice Number', Value: invoiceData.invoice_number },
    { Key: 'Invoice Date', Value: invoiceData.invoice_date },
    { Key: 'Vendor Name', Value: invoiceData.vendor_name },
    { Key: 'Vendor Address', Value: invoiceData.vendor_address },
    { Key: 'Vendor GST', Value: invoiceData.vendor_gst },
    { Key: 'Buyer Name', Value: invoiceData.buyer_name },
    { Key: 'Buyer GST', Value: invoiceData.buyer_gst },
    { Key: 'Currency', Value: invoiceData.currency },
    { Key: 'Taxable Amount', Value: invoiceData.taxable_amount },
    { Key: 'Tax Amount', Value: invoiceData.tax_amount },
    { Key: 'Total Amount', Value: invoiceData.total_amount },
  ];

  const lineItems = invoiceData.line_items.map((item) => ({
    Description: item.description,
    Quantity: item.quantity,
    Rate: item.rate,
    Amount: item.amount,
  }));

  const mainSheet = xlsx.utils.json_to_sheet(mainDetails);
  const lineItemsSheet = xlsx.utils.json_to_sheet(lineItems);

  // Adjust column widths
  mainSheet['!cols'] = [{ wch: 20 }, { wch: 30 }];
  lineItemsSheet['!cols'] = [
    { wch: 40 },
    { wch: 10 },
    { wch: 15 },
    { wch: 15 },
  ];

  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, mainSheet, 'Invoice Details');
  xlsx.utils.book_append_sheet(workbook, lineItemsSheet, 'Line Items');

  xlsx.writeFile(
    workbook,
    `Invoice-${invoiceData.invoice_number || 'data'}.xlsx`
  );
}
