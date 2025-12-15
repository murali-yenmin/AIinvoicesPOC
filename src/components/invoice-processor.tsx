'use client';

import { useState, useTransition } from 'react';
import type { Invoice } from '@/lib/invoice-schema';
import { FileUploader } from '@/components/file-uploader';
import { ResultsDisplay } from '@/components/results-display';
import { extractInvoiceData } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';

type Status = 'idle' | 'processing' | 'success' | 'error';

interface ProcessedInvoice {
  data: Invoice;
  preview: string;
}

export function InvoiceProcessor() {
  const [status, setStatus] = useState<Status>('idle');
  const [processedInvoices, setProcessedInvoices] = useState<ProcessedInvoice[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleFileProcess = (files: File[]) => {
    setStatus('processing');
    
    startTransition(async () => {
      const results: ProcessedInvoice[] = [];
      let hasError = false;

      for (const file of files) {
        try {
          const base64Image = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
          });

          const data = await extractInvoiceData(base64Image);
          results.push({ data, preview: base64Image });
        } catch (err) {
          hasError = true;
          toast({
            variant: 'destructive',
            title: `Extraction Failed for ${file.name}`,
            description: 'Could not extract data from this invoice.',
          });
        }
      }

      if (results.length > 0) {
        setProcessedInvoices(results);
        setActiveIndex(0);
        setStatus('success');
        toast({
          title: 'Extraction Complete',
          description: `Successfully processed ${results.length} out of ${files.length} invoices.`,
        });
      } else {
        setStatus(hasError ? 'error' : 'idle');
        if (!hasError) {
          toast({
            variant: 'destructive',
            title: 'No Files Processed',
            description: 'No valid invoice data could be extracted.',
          });
        }
      }
    });
  };

  const handleUseSample = async () => {
    const sampleImage = PlaceHolderImages.find(img => img.id === 'invoice-sample');
    if (!sampleImage) {
        toast({ variant: 'destructive', title: 'Sample not found' });
        return;
    }
    
    const response = await fetch(sampleImage.imageUrl);
    const blob = await response.blob();
    const file = new File([blob], "sample-invoice.jpg", { type: "image/jpeg" });
    handleFileProcess([file]);
  }

  const handleReset = () => {
    setStatus('idle');
    setProcessedInvoices([]);
    setActiveIndex(0);
  };
  
  const currentInvoice = processedInvoices[activeIndex];

  const renderContent = () => {
    switch (status) {
      case 'processing':
        return (
          <div className="flex flex-col items-center justify-center gap-4 text-center min-h-[50vh]">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h2 className="text-xl font-semibold">Processing Invoices...</h2>
            <p className="text-muted-foreground">
              Our AI is hard at work. This may take a few moments.
            </p>
          </div>
        );
      case 'success':
        return (
          currentInvoice && (
            <ResultsDisplay
              invoiceData={currentInvoice.data}
              invoiceImagePreviewUrl={currentInvoice.preview}
              onReset={handleReset}
              totalInvoices={processedInvoices.length}
              currentIndex={activeIndex}
              onInvoiceChange={setActiveIndex}
            />
          )
        );
      case 'error':
      case 'idle':
      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <FileUploader
              onFileSelect={handleFileProcess}
              status={status}
            />
             <div className="flex items-center gap-4 my-6 w-full max-w-2xl">
                <div className="h-px flex-1 bg-border" />
                <span className="text-muted-foreground">OR</span>
                <div className="h-px flex-1 bg-border" />
            </div>
            <Button variant="secondary" onClick={handleUseSample} disabled={isPending}>
                Use Sample Invoice
            </Button>
          </div>
        );
    }
  };

  return (
    <Card className="w-full max-w-7xl mx-auto shadow-lg bg-card/80 backdrop-blur">
      <CardContent className="p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </CardContent>
    </Card>
  );
}
