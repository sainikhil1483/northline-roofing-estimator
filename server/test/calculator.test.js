import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEstimate, validateAnswers } from '../src/services/calculator.js';
import { toPublicConfig } from '../src/services/public-config.js';
import { validateConfigUpdate } from '../src/services/config-validation.js';

const config = { modifiers: { waste_factor: 0.1, permit_flat_fee: 350, range_spread_pct: 12 }, questions: [
  { key: 'roof_area', type: 'number', min: 300, max: 12000, active: true, required: true },
  { key: 'material', type: 'select', active: true, required: true, options: [{ value: 'a', rate_per_sqft: 5 }] },
  { key: 'pitch', type: 'select', active: true, required: true, options: [{ value: 'p', multiplier: 1.2 }] },
  { key: 'layers', type: 'select', active: true, required: true, options: [{ value: 'l', tear_off_per_sqft: 1 }] },
  { key: 'stories', type: 'select', active: true, required: true, options: [{ value: 's', multiplier: 1.1 }] }
] };
test('calculates a bounded estimate on the server', () => assert.deepEqual(calculateEstimate(config, { roof_area: 1000, material: 'a', pitch: 'p', layers: 'l', stories: 's' }), { estimate_low: 7858, estimate_high: 10002 }));
test('validates number boundaries', () => assert.ok(validateAnswers(config, { roof_area: 200, material: 'a', pitch: 'p', layers: 'l', stories: 's' }).roof_area));
test('does not expose pricing metadata in the public configuration', () => {
  const publicConfig = toPublicConfig({ ...config, config_version: 9, business: { name: 'Test', region: 'Test region', currency: 'USD', internal_note: 'private' }, questions: [{ ...config.questions[1], options: [{ value: 'a', label: 'Option', rate_per_sqft: 5, multiplier: 1.2, tear_off_per_sqft: 1 }] }, { ...config.questions[0], active: false }] });
  assert.deepEqual(publicConfig, { config_version: 9, business: { name: 'Test', region: 'Test region', currency: 'USD' }, questions: [{ key: 'material', label: undefined, type: 'select', unit: undefined, required: true, min: undefined, max: undefined, options: [{ value: 'a', label: 'Option' }] }] });
});
test('protects required pricing inputs and rejects negative configuration values', () => {
  const editable = { ...config, business: { name: 'Test' }, questions: config.questions.map(question => ({ ...question, options: question.options?.map(option => ({ ...option })) })), modifiers: { ...config.modifiers } };
  assert.equal(validateConfigUpdate(editable), null);
  editable.questions.find(question => question.key === 'layers').active = false;
  assert.match(validateConfigUpdate(editable), /must remain active/);
  editable.questions.find(question => question.key === 'layers').active = true;
  editable.questions.find(question => question.key === 'material').options[0].rate_per_sqft = -1;
  assert.match(validateConfigUpdate(editable), /non-negative/);
});
