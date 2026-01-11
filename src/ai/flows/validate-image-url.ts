
'use server';

/**
 * @fileOverview Validates an image URL using AI to ensure it is a valid image.
 *
 * - validateImageUrl - A function that validates the image URL.
 * - ValidateImageUrlInput - The input type for the validateImageUrl function.
 * - ValidateImageUrlOutput - The return type for the validateImageUrl function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateImageUrlInputSchema = z.object({
  imageUrl: z.string().describe('The URL of the image to validate.'),
});
export type ValidateImageUrlInput = z.infer<typeof ValidateImageUrlInputSchema>;

const ValidateImageUrlOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the image URL is valid or not.'),
  reason: z
    .string() 
    .optional()
    .describe('The reason why the image URL is invalid, if applicable.'),
});
export type ValidateImageUrlOutput = z.infer<typeof ValidateImageUrlOutputSchema>;

export async function validateImageUrl(input: ValidateImageUrlInput): Promise<ValidateImageUrlOutput> {
  return validateImageUrlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validateImageUrlPrompt',
  input: {schema: ValidateImageUrlInputSchema},
  output: {schema: ValidateImageUrlOutputSchema},
  prompt: `You are an AI assistant that validates image URLs.

  Determine if the image URL ({{{imageUrl}}}) is a valid image URL.
  If it is a valid image URL, return isValid as true. Otherwise return isValid as false and provide a reason.
  Return the output as JSON.  Ensure the JSON is parseable. Do not include any surrounding text.`, 
});

const validateImageUrlFlow = ai.defineFlow(
  {
    name: 'validateImageUrlFlow',
    inputSchema: ValidateImageUrlInputSchema,
    outputSchema: ValidateImageUrlOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
