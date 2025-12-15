# **App Name**: InvoiceAI

## Core Features:

- Invoice Upload: Allow users to upload invoice images or PDFs via drag and drop.
- OCR Processing: Use Tesseract OCR to extract text from uploaded invoices.
- AI-Powered Data Extraction: Employ Gemini AI, acting as a tool, to parse the OCR output and extract key invoice fields, adhering to specified validation rules and GST-specific (India) logic. Implement retry and fallback mechanisms.
- Data Validation: Validate extracted data against predefined rules (e.g., date format, numeric values) and flag potential errors.
- Data Display and Editing: Display the extracted invoice data in a tabular format with editable fields for user correction.
- Excel Export: Enable users to export the extracted invoice data to an Excel (.xlsx) file.
- Error Handling and Reporting: Implement robust error handling throughout the system and provide clear error messages to the user.

## Style Guidelines:

- Primary color: Deep indigo (#3F51B5) for a professional and trustworthy feel.
- Background color: Light grey (#F0F0F0) for a clean and neutral backdrop.
- Accent color: Amber (#FFC107) to highlight key actions and editable fields.
- Body and headline font: 'Inter', a sans-serif font providing a clean and modern look suitable for both headings and body text.
- Code font: 'Source Code Pro' for displaying validation rules and error messages.
- Use simple, geometric icons to represent invoice elements (e.g., calendar for date, file for upload).
- Employ a clean, organized layout with clear visual hierarchy to present invoice data.
- Subtle animations for loading states and data updates to improve user experience.