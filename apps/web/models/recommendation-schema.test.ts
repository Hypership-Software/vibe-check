import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CheckAppSchema } from '@/models/recommendation-schema';

function firstError(input: unknown) {
  return CheckAppSchema.safeParse(input).error?.issues[0].message;
}

test('strips markup and collapses whitespace in the description', () => {
  const { description, tools } = CheckAppSchema.parse({
    description: ' <b>My</b>   app\n\n\n\nhere ',
  });

  assert.equal(description, 'My app\n\nhere');
  assert.deepEqual(tools, []);
});

test('rejects descriptions that are empty, too long or not words', () => {
  assert.equal(firstError({ description: ' ' }), 'Please describe what you are building');
  assert.equal(
    firstError({ description: 'a'.repeat(1001) }),
    'Description must be 1000 characters or less'
  );
  assert.equal(
    firstError({ description: '12345 67' }),
    'Please enter a real description of what you are building'
  );
});

test('rejects unknown tools', () => {
  assert.ok(firstError({ description: 'A blog', tools: ['notepad'] }));
});
