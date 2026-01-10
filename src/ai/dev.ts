import { config } from 'dotenv';
config();

// IMPORTANT: Flows must be imported AFTER config() is called.
import '@/ai/flows/validate-image-url.ts';
