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

export function InvoiceProcessor() {
  const [status, setStatus] = useState<Status>('idle');
  const [invoiceData, setInvoiceData] = useState<Invoice | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleFileProcess = (file: File) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64Image = reader.result as string;
      setFilePreview(base64Image);
      setStatus('processing');
      
      startTransition(async () => {
        try {
          const data = await extractInvoiceData(base64Image);
          setInvoiceData(data);
          setStatus('success');
          toast({
            title: 'Extraction Successful',
            description: 'Invoice data has been extracted by AI.',
          });
        } catch (err) {
          setStatus('error');
          toast({
            variant: 'destructive',
            title: 'Extraction Failed',
            description: 'Could not extract data from the invoice.',
          });
        }
      });
    };
    reader.onerror = () => {
      setStatus('error');
      toast({
        variant: 'destructive',
        title: 'File Read Error',
        description: 'Could not read the selected file.',
      });
    };
  };

  const handleUseSample = async () => {
    const sampleImage = PlaceHolderImages.find(img => img.id === 'invoice-sample');
    if (!sampleImage) {
        toast({ variant: 'destructive', title: 'Sample not found' });
        return;
    }
    
    // Fetch the image and convert to blob, then File
    const response = await fetch(sampleImage.imageUrl);
    const blob = await response.blob();
    const file = new File([blob], "sample-invoice.jpg", { type: "image/jpeg" });
    handleFileProcess(file);
  }

  const handleReset = () => {
    setStatus('idle');
    setInvoiceData(null);
    setFilePreview(null);
  };

  const renderContent = () => {
    switch (status) {
      case 'processing':
        return (
          <div className="flex flex-col items-center justify-center gap-4 text-center min-h-[50vh]">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h2 className="text-xl font-semibold">Processing Invoice...</h2>
            <p className="text-muted-foreground">
              Our AI is hard at work. This may take a few moments.
            </p>
          </div>
        );
      case 'success':
        return (
          invoiceData &&
          filePreview && (
            <ResultsDisplay
              invoiceData={invoiceData}
              invoiceImagePreviewUrl={filePreview}
              onReset={handleReset}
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
