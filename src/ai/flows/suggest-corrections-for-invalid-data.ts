'use server';

/**
 * @fileOverview This file defines a Genkit flow to suggest corrections for invalid data in extracted invoice fields.
 *
 * - suggestCorrections - An async function that takes invoice data and returns suggested corrections.
 * - SuggestCorrectionsInput - The input type for the suggestCorrections function.
 * - SuggestCorrectionsOutput - The output type for the suggestCorrections function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCorrectionsInputSchema = z.object({
  invoiceData: z.record(z.string().nullable()).describe('The extracted invoice data.'),
  invoiceImage: z.string().describe(
    "The invoice image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
  validationErrors: z.array(z.string()).describe('A list of validation errors for the invoice data.'),
});
export type SuggestCorrectionsInput = z.infer<typeof SuggestCorrectionsInputSchema>;

const SuggestCorrectionsOutputSchema = z.record(z.array(z.string())).describe('Suggested corrections for each invalid field.');
export type SuggestCorrectionsOutput = z.infer<typeof SuggestCorrectionsOutputSchema>;

export async function suggestCorrections(input: SuggestCorrectionsInput): Promise<SuggestCorrectionsOutput> {
  return suggestCorrectionsFlow(input);
}

const suggestCorrectionsPrompt = ai.definePrompt({
  name: 'suggestCorrectionsPrompt',
  input: {schema: SuggestCorrectionsInputSchema},
  output: {schema: SuggestCorrectionsOutputSchema},
  prompt: `You are an AI assistant specialized in suggesting corrections for invalid data in invoice fields.

  Given the following invoice data, a list of validation errors, and the invoice image, suggest possible corrections for each invalid field.

  Invalid Fields:
  {{#each validationErrors}}
  - {{this}}
  {{/each}}

  Invoice Data:
  {{#each invoiceData}}
  {{@key}}: {{this}}
  {{/each}}

  Invoice Image: {{media url=invoiceImage}}

  Consider common invoice patterns and the visual information from the invoice image to provide accurate and relevant suggestions. If you do not see something in the image, return an empty list for the field.

  Return your answer in JSON format.
`,
});

const suggestCorrectionsFlow = ai.defineFlow(
  {
    name: 'suggestCorrectionsFlow',
    inputSchema: SuggestCorrectionsInputSchema,
    outputSchema: SuggestCorrectionsOutputSchema,
  },
  async input => {
    const {output} = await suggestCorrectionsPrompt(input);
    return output!;
  }
);
