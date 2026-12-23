import { FEATURES, type Feature, type FeatureId } from '@/lib/features';

const RELATIONS: Record<FeatureId, FeatureId[]> = {
  auth: ['payments', 'crm', 'email'],
  payments: ['auth', 'data-export', 'monitoring'],
  'file-uploads': ['auth', 'monitoring', 'search'],
  email: ['auth', 'push-notifications', 'background-jobs'],
  realtime: ['monitoring', 'push-notifications', 'auth'],
  search: ['analytics', 'ai', 'monitoring'],
  'background-jobs': ['monitoring', 'email', 'data-export'],
  'push-notifications': ['email', 'realtime', 'auth'],
  analytics: ['monitoring', 'search', 'feature-flags'],
  'data-export': ['auth', 'background-jobs', 'payments'],
  'feature-flags': ['analytics', 'monitoring', 'ai'],
  ai: ['monitoring', 'auth', 'search'],
  cms: ['search', 'file-uploads', 'auth'],
  monitoring: ['analytics', 'background-jobs', 'realtime'],
  comments: ['auth', 'push-notifications', 'search'],
  support: ['email', 'crm', 'push-notifications'],
  crm: ['email', 'analytics', 'auth'],
  scheduling: ['email', 'push-notifications', 'realtime'],
  maps: ['search', 'analytics', 'monitoring'],
};

export function getRelatedFeatures(featureId: FeatureId): Feature[] {
  return RELATIONS[featureId].flatMap((relatedId) =>
    FEATURES.filter((feature) => feature.id === relatedId)
  );
}
