'use client';

import { useForm, useFieldArray, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { invoiceSchema, type Invoice } from '@/lib/invoice-schema';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Trash2, PlusCircle, Download, Save } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { SuggestionPopover } from '@/components/suggestion-popover';
import { useEffect } from 'react';

interface DataTableProps {
  initialData: Invoice;
  onExport: (data: Invoice) => void;
  invoiceImagePreviewUrl: string;
}

type FormFieldProps = {
  form: UseFormReturn<Invoice>;
  name: keyof Invoice;
  label: string;
  placeholder: string;
  type?: string;
  invoiceImagePreviewUrl: string;
};

function InvoiceFormField({ form, name, label, placeholder, type = 'text', invoiceImagePreviewUrl }: FormFieldProps) {
    const { formState: { errors }, getValues } = form;
    const hasError = !!errors[name];

    return (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <div className="flex items-center gap-2">
                        <FormControl>
                            <Input placeholder={placeholder} type={type} {...field} value={field.value ?? ''} />
                        </FormControl>
                        {hasError && (
                            <SuggestionPopover
                                fieldName={name}
                                currentValue={field.value}
                                onSuggestionSelect={(value) => form.setValue(name, value, { shouldValidate: true })}
                                formValues={getValues()}
                                invoiceImage={invoiceImagePreviewUrl}
                            />
                        )}
                    </div>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}


export function DataTable({ initialData, onExport, invoiceImagePreviewUrl }: DataTableProps) {
  const { toast } = useToast();
  const form = useForm<Invoice>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: initialData,
  });
  
  useEffect(() => {
    form.reset(initialData);
  }, [initialData, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'line_items',
  });

  const onSubmit = (data: Invoice) => {
    toast({
      title: 'Data Saved',
      description: 'Your changes have been successfully saved.',
    });
    // In a real app, this would send data to a server
    console.log('Form data saved:', data);
  };
  
  const handleExport = () => {
    form.handleSubmit((data) => {
      onExport(data);
      toast({
        title: 'Exporting to Excel',
        description: 'Your invoice data is being downloaded.',
      });
    }, (errors) => {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fix the errors before exporting.',
      });
    })();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
            <CardDescription>All fields support AI-powered suggestions. Click the ✨ icon on invalid fields.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InvoiceFormField form={form} name="invoice_number" label="Invoice Number" placeholder="e.g., INV-123" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
              <InvoiceFormField form={form} name="invoice_date" label="Invoice Date" placeholder="YYYY-MM-DD" type="date" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
            </div>

            <Separator />
            
            <h3 className="text-lg font-medium">Vendor</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InvoiceFormField form={form} name="vendor_name" label="Vendor Name" placeholder="Vendor's company name" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
              <InvoiceFormField form={form} name="vendor_gst" label="Vendor GST" placeholder="Vendor's GSTIN" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
              <div className="md:col-span-2">
                <InvoiceFormField form={form} name="vendor_address" label="Vendor Address" placeholder="Vendor's full address" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
              </div>
            </div>

            <Separator />

            <h3 className="text-lg font-medium">Buyer</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InvoiceFormField form={form} name="buyer_name" label="Buyer Name" placeholder="Buyer's company name" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
              <InvoiceFormField form={form} name="buyer_gst" label="Buyer GST" placeholder="Buyer's GSTIN" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
            </div>

            <Separator />

            <h3 className="text-lg font-medium">Line Items</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40%]">Description</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => (
                    <TableRow key={field.id}>
                      <TableCell><FormField control={form.control} name={`line_items.${index}.description`} render={({ field }) => <Input {...field} placeholder="Item description" value={field.value ?? ''} />} /></TableCell>
                      <TableCell><FormField control={form.control} name={`line_items.${index}.quantity`} render={({ field }) => <Input type="number" {...field} placeholder="0" value={field.value ?? 0} />} /></TableCell>
                      <TableCell><FormField control={form.control} name={`line_items.${index}.rate`} render={({ field }) => <Input type="number" {...field} placeholder="0.00" value={field.value ?? 0} />} /></TableCell>
                      <TableCell><FormField control={form.control} name={`line_items.${index}.amount`} render={({ field }) => <Input type="number" {...field} placeholder="0.00" value={field.value ?? 0} />} /></TableCell>
                      <TableCell>
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ description: '', quantity: 1, rate: 0, amount: 0 })}
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
            
            <Separator />
            
            <h3 className="text-lg font-medium">Totals</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <InvoiceFormField form={form} name="currency" label="Currency" placeholder="e.g., USD" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
                <InvoiceFormField form={form} name="taxable_amount" label="Taxable Amount" placeholder="0.00" type="number" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
                <InvoiceFormField form={form} name="tax_amount" label="Tax Amount" placeholder="0.00" type="number" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
                <InvoiceFormField form={form} name="total_amount" label="Total Amount" placeholder="0.00" type="number" invoiceImagePreviewUrl={invoiceImagePreviewUrl} />
            </div>

          </CardContent>
          <CardFooter className="flex justify-end gap-2">
             <Button variant="secondary" type="submit">
                <Save className="mr-2 h-4 w-4" />
                Save Changes
            </Button>
            <Button type="button" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Export to Excel
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
