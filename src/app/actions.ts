
'use server';

import { ai } from '@/ai/genkit';
import { recognizeAndHighlightAllergens } from '@/ai/flows/recognize-and-highlight-allergens';
import { z } from 'zod';

const OcrInputSchema = z.object({
  image: z.string().describe(
    "An image of an ingredient list, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});
const OcrOutputSchema = z.object({
  text: z.string().describe('The extracted text from the ingredient list.'),
});

const ocrPrompt = ai.definePrompt({
  name: 'ocrPrompt',
  input: { schema: OcrInputSchema },
  output: { schema: OcrOutputSchema },
  prompt: `You are an OCR tool. Extract the text content from the provided image of an ingredient list. Return only the text. If the image does not seem to contain a list of ingredients, return an empty string.
  Image: {{media url=image}}`
});

async function extractTextFromImage(imageDataUri: string): Promise<string> {
    try {
        const { output } = await ocrPrompt({ image: imageDataUri });
        return output?.text ?? '';
    } catch (error) {
        console.error('Error during OCR:', error);
        return '';
    }
}


export async function scanImageAndHighlightAllergens(
  imageDataUri: string,
  customAllergenList: string
): Promise<{ highlightedText: string; error?: string }> {
  if (!imageDataUri) {
    return { highlightedText: '', error: 'No image provided.' };
  }

  try {
    const ingredientList = await extractTextFromImage(imageDataUri);

    if (!ingredientList) {
      return { highlightedText: '', error: 'Could not read text from the image. Please try a clearer picture.' };
    }

    const result = await recognizeAndHighlightAllergens({
      ingredientList,
      customAllergenList,
    });
    
    return { highlightedText: result.highlightedIngredientList };
  } catch (error) {
    console.error('Error in scanAndHighlight flow:', error);
    return { highlightedText: '', error: 'An unexpected error occurred during analysis.' };
  }
}
