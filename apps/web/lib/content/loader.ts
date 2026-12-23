import { z } from 'zod';
import { FEATURES, type FeatureName } from '@/lib/features';
import generatedContent from '@/lib/generated/features.json';
import { FeatureContentSchema, type FeatureContent } from '@/lib/types/feature-content';

const CONTENT_BY_FEATURE = z
  .record(z.enum(FEATURES.map((feature) => feature.name)), FeatureContentSchema)
  .parse(generatedContent);

export function getFeatureContent(featureName: FeatureName): FeatureContent {
  return CONTENT_BY_FEATURE[featureName];
}
