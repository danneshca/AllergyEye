'use server';
/**
 * @fileOverview An allergen recognition and highlighting AI agent.
 *
 * - recognizeAndHighlightAllergens - A function that handles the allergen recognition and highlighting process.
 * - RecognizeAndHighlightAllergensInput - The input type for the recognizeAndHighlightAllergens function.
 * - RecognizeAndHighlightAllergensOutput - The return type for the recognizeAndHighlightAllergens function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecognizeAndHighlightAllergensInputSchema = z.object({
  ingredientList: z
    .string()
    .describe('The ingredient list to analyze for allergens.'),
  customAllergenList: z
    .string()
    .optional()
    .describe('A comma separated list of custom allergens to check against.'),
});
export type RecognizeAndHighlightAllergensInput =
  z.infer<typeof RecognizeAndHighlightAllergensInputSchema>;

const RecognizeAndHighlightAllergensOutputSchema = z.object({
  highlightedIngredientList: z
    .string()
    .describe('The ingredient list with allergens highlighted.'),
});
export type RecognizeAndHighlightAllergensOutput =
  z.infer<typeof RecognizeAndHighlightAllergensOutputSchema>;

export async function recognizeAndHighlightAllergens(
  input: RecognizeAndHighlightAllergensInput
): Promise<RecognizeAndHighlightAllergensOutput> {
  return recognizeAndHighlightAllergensFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recognizeAndHighlightAllergensPrompt',
  input: {
    schema: RecognizeAndHighlightAllergensInputSchema,
  },
  output: {
    schema: RecognizeAndHighlightAllergensOutputSchema,
  },
  prompt: `You are an AI assistant designed to identify and highlight potential allergens in an ingredient list.

  Your task is to analyze the provided ingredient list and highlight any ingredients that are known allergens.
  Highlight allergens by wrapping them in <mark> tags.

  Ingredient List: {{{ingredientList}}}

  Custom Allergen List (optional, comma separated): {{{customAllergenList}}}

  If a custom allergen list is provided, also highlight any ingredients that match items on that list.

  Return the ingredient list with all identified allergens highlighted.
  If no allergens are found, return the original ingredient list.
  `,
});

const recognizeAndHighlightAllergensFlow = ai.defineFlow(
  {
    name: 'recognizeAndHighlightAllergensFlow',
    inputSchema: RecognizeAndHighlightAllergensInputSchema,
    outputSchema: RecognizeAndHighlightAllergensOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
