'use server';

import { aiService } from '@/services/ai.service';
import { prettifyError } from '@/lib/utils';
import {
  getRecommendations,
  toRecommendation,
  type RecommendationResult,
} from '@/lib/recommendation-engine';
import { CheckAppSchema } from '@/models/recommendation-schema';

type CheckAppResult =
  | { success: true; recommendations: RecommendationResult[] }
  | { success: false; error: string };

export async function checkApp(
  description: string,
  tools: string[] = []
): Promise<CheckAppResult> {
  const validated = CheckAppSchema.safeParse({ description, tools });

  if (!validated.success) {
    return { success: false, error: prettifyError(validated.error) };
  }

  const { description: trimmedDescription, tools: validatedTools } = validated.data;

  try {
    const features = await aiService.matchFeatures(trimmedDescription, validatedTools);

    if (features.length === 0) {
      return {
        success: false,
        error: 'That doesn\'t look like an app description. Try something like "A marketplace for freelance designers with payments and messaging".',
      };
    }

    return { success: true, recommendations: features.map(toRecommendation) };
  } catch (error) {
    console.error('AI feature matching failed, using keyword matching instead:', String(error));
    return { success: true, recommendations: getRecommendations(trimmedDescription) };
  }
}
