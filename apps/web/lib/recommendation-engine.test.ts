import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getRecommendations } from '@/lib/recommendation-engine';

function recommendedIds(description: string) {
  return getRecommendations(description).map((recommendation) => recommendation.featureId);
}

test('ranks features by how strongly the description mentions them', () => {
  assert.equal(recommendedIds('store locator with gps and delivery tracking')[0], 'maps');
  assert.equal(recommendedIds('AI chatbot that summarizes PDFs')[0], 'ai');
});

test('includes auth and monitoring even when nothing matches', () => {
  const featureIds = recommendedIds('x');

  assert.ok(featureIds.includes('auth'));
  assert.ok(featureIds.includes('monitoring'));
});

test('returns at most seven features', () => {
  assert.equal(recommendedIds('login payments upload email chat search cron push csv ai').length, 7);
});
