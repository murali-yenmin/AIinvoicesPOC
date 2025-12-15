'use client';

import { useState, type DragEvent } from 'react';
import { UploadCloud, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface FileUploaderProps {
  onFileSelect: (files: File[]) => void;
  status: 'idle' | 'error';
}

export function FileUploader({ onFileSelect, status }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const selectedFiles = Array.from(files);
      const validFiles = selectedFiles.filter(file =>
        file.type.startsWith('image/') ||
        file.type === 'application/pdf'
      );
      
      if(validFiles.length !== selectedFiles.length) {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Some files were not valid. Only JPG, PNG, or PDF files are accepted.',
        });
      }

      if (validFiles.length > 0) {
        onFileSelect(validFiles);
      }
    }
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    handleFileChange(files);
  };

  return (
    <div
      className={cn(
        'w-full max-w-2xl mx-auto flex flex-col items-center justify-center p-8 sm:p-12 border-2 border-dashed rounded-lg transition-colors duration-300',
        isDragging
          ? 'border-primary bg-primary/10'
          : 'border-border hover:border-primary/50',
        status === 'error' && 'border-destructive bg-destructive/10'
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {status === 'error' ? (
        <AlertCircle className="h-16 w-16 text-destructive mb-4" />
      ) : (
        <UploadCloud className="h-16 w-16 text-muted-foreground mb-4" />
      )}
      <h2 className="text-2xl font-semibold mb-2 text-center">
        {status === 'error'
          ? 'An Error Occurred'
          : 'Upload Your Invoices'}
      </h2>
      <p className="text-muted-foreground mb-6 text-center">
        {status === 'error'
          ? 'Something went wrong. Please try again.'
          : 'Drag & drop JPG, PNG, or PDF files here'}
      </p>
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-border" />
        <span className="text-muted-foreground">OR</span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <Button
        size="lg"
        className="mt-6"
        onClick={() => document.getElementById('file-input')?.click()}
      >
        Browse Files
      </Button>
      <input
        id="file-input"
        type="file"
        multiple
        className="hidden"
        accept="image/jpeg,image/png,application/pdf"
        onChange={(e) => handleFileChange(e.target.files)}
      />
      <p className="text-xs text-muted-foreground mt-6 text-center">
        Your invoices will be processed securely.
      </p>
    </div>
  );
}
