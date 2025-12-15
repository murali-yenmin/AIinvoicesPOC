'use client';

import { useState } from 'react';
import { Wand2, Loader2, ServerCrash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { getFieldSuggestions } from '@/app/actions';

interface SuggestionPopoverProps {
  fieldName: string;
  currentValue: any;
  onSuggestionSelect: (value: string) => void;
  formValues: Record<string, any>;
  invoiceImage: string;
}

export function SuggestionPopover({
  fieldName,
  currentValue,
  onSuggestionSelect,
  formValues,
  invoiceImage,
}: SuggestionPopoverProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Create a serializable version of formValues
      const serializableFormValues: Record<string, string | null> = {};
      for (const key in formValues) {
        serializableFormValues[key] =
          formValues[key] === null || formValues[key] === undefined
            ? null
            : String(formValues[key]);
      }

      const result = await getFieldSuggestions(
        serializableFormValues,
        invoiceImage,
        [fieldName] // Send only the current field with an error
      );
      
      if (result?.error) {
        throw new Error(result.error);
      }
      
      setSuggestions(result?.[fieldName] || []);
    } catch (e: any) {
      setError(e.message || 'Failed to fetch suggestions.');
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Popover onOpenChange={(open) => !open && setSuggestions([])}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-accent hover:text-accent/80"
          onClick={fetchSuggestions}
        >
          <Wand2 className="h-4 w-4" />
          <span className="sr-only">Get AI Suggestions</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-2">
        <div className="space-y-2">
          <p className="text-sm font-medium text-center">AI Suggestions</p>
          {isLoading && (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center p-2 text-center text-destructive">
                <ServerCrash className="h-6 w-6 mb-2"/>
                <p className="text-xs">{error}</p>
            </div>
          )}
          {!isLoading && !error && suggestions.length === 0 && (
            <p className="text-xs text-muted-foreground text-center p-2">
              No suggestions found.
            </p>
          )}
          <div className="flex flex-col gap-1">
            {suggestions.map((suggestion, i) => (
              <Button
                key={i}
                variant="ghost"
                size="sm"
                className="justify-start"
                onClick={() => onSuggestionSelect(suggestion)}
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
