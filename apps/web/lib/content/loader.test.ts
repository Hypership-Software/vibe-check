import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getFeatureContent } from '@/lib/content/loader';
import { FEATURES } from '@/lib/features';

test('every feature has content for both approaches', () => {
  const incomplete = FEATURES.filter((feature) => {
    const { auditPrompts, checklist } = getFeatureContent(feature.name);
    return [auditPrompts.service, auditPrompts.diy, checklist.service, checklist.diy].some(
      (entries) => entries.length === 0
    );
  });

  assert.deepEqual(incomplete, []);
});
