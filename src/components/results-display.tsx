'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Invoice } from '@/lib/invoice-schema';
import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { Download, RotateCcw, PanelLeftClose, PanelRightClose, ChevronLeft, ChevronRight } from 'lucide-react';
import { exportToExcel } from '@/lib/xlsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ResultsDisplayProps {
  invoiceData: Invoice;
  invoiceImagePreviewUrl: string;
  onReset: () => void;
  totalInvoices: number;
  currentIndex: number;
  onInvoiceChange: (index: number) => void;
}

export function ResultsDisplay({
  invoiceData,
  invoiceImagePreviewUrl,
  onReset,
  totalInvoices,
  currentIndex,
  onInvoiceChange
}: ResultsDisplayProps) {
  const [isImageVisible, setIsImageVisible] = useState(true);

  const handleExport = (data: Invoice) => {
    exportToExcel(data);
  };
  
  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Extracted Data</h1>
          <p className="text-muted-foreground">Review, edit, and export your invoice data.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {totalInvoices > 1 && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => onInvoiceChange(currentIndex - 1)} disabled={currentIndex === 0}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium text-muted-foreground">
                Invoice {currentIndex + 1} of {totalInvoices}
              </span>
              <Button variant="outline" size="icon" onClick={() => onInvoiceChange(currentIndex + 1)} disabled={currentIndex === totalInvoices - 1}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
          <Button variant="outline" onClick={onReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Process Another
          </Button>
          <Button variant="outline" onClick={() => setIsImageVisible(!isImageVisible)}>
            {isImageVisible ? <PanelLeftClose className="mr-2 h-4 w-4" /> : <PanelRightClose className="mr-2 h-4 w-4" />}
            Toggle Preview
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {isImageVisible && (
           <Card className="sticky top-20">
             <CardHeader>
               <CardTitle>Invoice Preview</CardTitle>
             </CardHeader>
             <CardContent>
                <ScrollArea className="h-[70vh] rounded-md border">
                  <Image
                    src={invoiceImagePreviewUrl}
                    alt="Invoice Preview"
                    width={800}
                    height={1131}
                    className="w-full h-auto object-contain"
                    data-ai-hint="invoice document"
                  />
                </ScrollArea>
             </CardContent>
           </Card>
        )}
        <div className={!isImageVisible ? "lg:col-span-2" : ""}>
          <DataTable key={currentIndex} initialData={invoiceData} onExport={handleExport} invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
        </div>
      </div>
    </div>
  );
}
