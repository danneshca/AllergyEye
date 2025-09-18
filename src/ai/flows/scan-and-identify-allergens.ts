'use server';
/**
 * @fileOverview An allergen identifier AI agent.
 *
 * - scanAndIdentifyAllergens - A function that handles the allergen identification process.
 * - ScanAndIdentifyAllergensInput - The input type for the scanAndIdentifyAllergens function.
 * - ScanAndIdentifyAllergensOutput - The return type for the scanAndIdentifyAllergens function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScanAndIdentifyAllergensInputSchema = z.object({
  ingredientListImage: z
    .string()
    .describe(
      "An image of an ingredient list, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ScanAndIdentifyAllergensInput = z.infer<typeof ScanAndIdentifyAllergensInputSchema>;

const ScanAndIdentifyAllergensOutputSchema = z.object({
  allergens: z.array(z.string()).describe('A list of identified allergens.'),
});
export type ScanAndIdentifyAllergensOutput = z.infer<typeof ScanAndIdentifyAllergensOutputSchema>;

export async function scanAndIdentifyAllergens(input: ScanAndIdentifyAllergensInput): Promise<ScanAndIdentifyAllergensOutput> {
  return scanAndIdentifyAllergensFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scanAndIdentifyAllergensPrompt',
  input: {schema: ScanAndIdentifyAllergensInputSchema},
  output: {schema: ScanAndIdentifyAllergensOutputSchema},
  prompt: `You are an AI trained to identify potential allergens in an ingredient list.

  Analyze the ingredient list provided in the image and extract all possible allergens.

  Image: {{media url=ingredientListImage}}
  \n  Return the allergens as a list of strings.
  `,
});

const scanAndIdentifyAllergensFlow = ai.defineFlow(
  {
    name: 'scanAndIdentifyAllergensFlow',
    inputSchema: ScanAndIdentifyAllergensInputSchema,
    outputSchema: ScanAndIdentifyAllergensOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
