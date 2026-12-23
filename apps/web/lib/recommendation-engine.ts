import { getFeatureContent } from '@/lib/content/loader';
import { FEATURES, type Feature, type FeatureId } from '@/lib/features';
import type { FeatureContent } from '@/lib/types/feature-content';

type RiskLevel = FeatureContent['dangerZone']['riskLevel'];

export interface RecommendationResult {
  featureId: FeatureId;
  featureName: string;
  shortDescription: string;
  headline: string;
  riskLevel: RiskLevel;
}

const MAX_RECOMMENDATIONS = 7;

const KEYWORD_MAP: Record<FeatureId, string[]> = {
  auth: [
    'login', 'sign up', 'signup', 'sign in', 'signin', 'account', 'password',
    'users', 'profile', 'register', 'registration', 'oauth', 'sso',
    'authentication', 'session', '2fa', 'mfa', 'roles', 'permissions',
  ],
  payments: [
    'pay', 'payment', 'subscription', 'billing', 'stripe', 'marketplace',
    'store', 'cart', 'checkout', 'pricing', 'plan', 'credit card', 'invoice',
    'ecommerce', 'e-commerce', 'shop', 'purchase', 'buy', 'sell', 'revenue',
    'saas', 'freemium', 'premium', 'monetize',
  ],
  'file-uploads': [
    'upload', 'file', 'image', 'photo', 'video', 'document', 'attachment',
    'media', 'gallery', 'storage', 'pdf', 'avatar', 'resume', 'portfolio',
  ],
  email: [
    'email', 'mail', 'newsletter', 'invite', 'invitation', 'notification email',
    'welcome email', 'transactional', 'smtp', 'sendgrid', 'mailgun',
  ],
  realtime: [
    'chat', 'message', 'messaging', 'live', 'collaboration', 'sync',
    'real-time', 'realtime', 'websocket', 'multiplayer', 'feed',
    'activity feed', 'instant', 'presence', 'typing indicator',
  ],
  search: [
    'search', 'filter', 'find', 'lookup', 'autocomplete', 'typeahead',
    'full-text', 'browse', 'discover', 'explore', 'catalog', 'directory',
    'listing', 'listings',
  ],
  'background-jobs': [
    'background', 'queue', 'cron', 'scheduled', 'batch', 'processing',
    'import', 'export data', 'worker', 'pipeline', 'etl', 'scrape',
    'scraping', 'sync data', 'migration',
  ],
  'push-notifications': [
    'notification', 'push', 'alert', 'reminder', 'digest', 'notify',
    'bell', 'inbox',
  ],
  analytics: [
    'analytics', 'tracking', 'metrics', 'dashboard', 'reporting',
    'insights', 'funnel', 'conversion', 'events', 'usage',
  ],
  'data-export': [
    'export', 'download', 'csv', 'report', 'gdpr', 'data portability',
    'compliance', 'backup',
  ],
  'feature-flags': [
    'feature flag', 'toggle', 'rollout', 'experiment', 'a/b test',
    'ab test', 'canary', 'beta', 'early access',
  ],
  ai: [
    'ai', 'llm', 'gpt', 'claude', 'openai', 'chatbot', 'copilot',
    'assistant', 'generate', 'generative', 'machine learning', 'ml',
    'prompt', 'embedding', 'vector', 'rag', 'summarize', 'translate',
  ],
  cms: [
    'cms', 'blog', 'content', 'editor', 'wysiwyg', 'rich text',
    'markdown', 'landing page', 'marketing page', 'article', 'post',
    'publishing',
  ],
  monitoring: [
    'monitoring', 'error tracking', 'logging', 'observability', 'uptime',
    'alerting', 'sentry', 'datadog', 'health check', 'crash',
  ],
  comments: [
    'comment', 'review', 'rating', 'feedback', 'social', 'community',
    'forum', 'discussion', 'reply', 'like', 'vote', 'upvote',
    'user generated', 'ugc', 'moderation',
  ],
  support: [
    'support', 'help desk', 'helpdesk', 'ticket', 'customer service',
    'live chat', 'zendesk', 'intercom', 'faq', 'knowledge base',
    'contact us',
  ],
  crm: [
    'crm', 'lead', 'leads', 'deal', 'pipeline', 'sales', 'prospect',
    'contact management', 'customer relationship', 'outreach', 'follow up',
  ],
  scheduling: [
    'booking', 'appointment', 'calendar', 'schedule', 'reservation',
    'availability', 'time slot', 'timeslot', 'reschedule', 'meeting',
    'session', 'class', 'event', 'recurring', 'dentist', 'doctor',
    'salon', 'spa', 'tutor', 'coach', 'consultant', 'therapist',
  ],
  maps: [
    'map', 'location', 'geolocation', 'gps', 'address', 'directions',
    'nearby', 'distance', 'route', 'delivery', 'tracking', 'fleet',
    'store locator', 'geocode', 'latitude', 'longitude', 'places',
    'restaurant', 'driver', 'ride', 'pickup', 'dropoff',
  ],
};

const ALWAYS_INCLUDE: ReadonlySet<FeatureId> = new Set(['auth', 'monitoring']);

const RISK_BOOST: Record<RiskLevel, number> = {
  critical: 2,
  high: 1,
  moderate: 0,
};

export function toRecommendation(feature: Feature): RecommendationResult {
  const { headline, riskLevel } = getFeatureContent(feature.name).dangerZone;

  return {
    featureId: feature.id,
    featureName: feature.name,
    shortDescription: feature.shortDescription,
    headline,
    riskLevel,
  };
}

function scoreRecommendation(
  { featureId, riskLevel }: RecommendationResult,
  description: string
): number {
  const keywordMatches = KEYWORD_MAP[featureId].filter((keyword) =>
    description.includes(keyword)
  ).length;
  const minimumScore = ALWAYS_INCLUDE.has(featureId) ? 1 : 0;

  return Math.max(keywordMatches, minimumScore) + RISK_BOOST[riskLevel];
}

export function getRecommendations(description: string): RecommendationResult[] {
  const lowerDescription = description.toLowerCase();

  return FEATURES.map(toRecommendation)
    .map((recommendation) => ({
      recommendation,
      score: scoreRecommendation(recommendation, lowerDescription),
    }))
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score)
    .slice(0, MAX_RECOMMENDATIONS)
    .map(({ recommendation }) => recommendation);
}
