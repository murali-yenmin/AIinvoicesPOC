'use client';

import Image from 'next/image';
import { useState } from 'react';
import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { Download, RotateCcw, PanelLeftClose, PanelRightClose, ChevronLeft, ChevronRight } from 'lucide-react';
import { exportAllToExcel } from '@/lib/xlsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { ProcessedInvoice } from './invoice-processor';
import { useToast } from '@/hooks/use-toast';

interface ResultsDisplayProps {
  processedInvoices: ProcessedInvoice[];
  onReset: () => void;
  currentIndex: number;
  onInvoiceChange: (index: number) => void;
}

export function ResultsDisplay({
  processedInvoices,
  onReset,
  currentIndex,
  onInvoiceChange
}: ResultsDisplayProps) {
  const [isImageVisible, setIsImageVisible] = useState(true);
  const { toast } = useToast();
  const totalInvoices = processedInvoices.length;
  const currentInvoice = processedInvoices[currentIndex];

  const handleExportAll = () => {
    const allInvoiceData = processedInvoices.map(p => p.data);
    exportAllToExcel(allInvoiceData);
    toast({
      title: 'Exporting All to Excel',
      description: 'All your invoice data is being downloaded.',
    });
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
          <Button onClick={handleExportAll}>
            <Download className="mr-2 h-4 w-4" />
            Export All
          </Button>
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
                    src={currentInvoice.preview}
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
          <DataTable key={currentIndex} initialData={currentInvoice.data} invoiceImagePreviewUrl={currentInvoice.preview} />
        </div>
      </div>
    </div>
  );
}
