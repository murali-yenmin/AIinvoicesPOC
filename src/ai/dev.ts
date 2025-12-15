import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-corrections-for-invalid-data.ts';
import '@/ai/flows/generate-invoice-description-from-image.ts';