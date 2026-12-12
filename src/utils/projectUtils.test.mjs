import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMonthlyCompletionSeries,
  buildProjectHistorySeries,
  calculateProgress,
  resolveProjectStatus,
  validateProjectForm,
} from './projectUtils.js';

test('calculateProgress computes percentage dynamically and handles edge cases', () => {
  assert.equal(calculateProgress(50, 100), 50);
  assert.equal(calculateProgress(1, 3), 33.3);
  assert.equal(calculateProgress(0, 100), 0);
  assert.equal(calculateProgress(150, 100), 100);
  assert.equal(calculateProgress(10, 0), 0);
  assert.equal(calculateProgress(-5, 100), 0);
});

test('resolveProjectStatus marks project completed when achieved equals target', () => {
  assert.equal(resolveProjectStatus(100, 100, 'active'), 'completed');
  assert.equal(resolveProjectStatus(50, 100, 'active'), 'active');
  assert.equal(resolveProjectStatus(50, 100, 'completed'), 'completed');
});

test('validateProjectForm enforces target > 0, achieved >= 0, achieved <= target, and date order', () => {
  const valid = {
    name: 'Forest Restoration',
    location: 'Kodagu',
    category: 'Tree Plantation',
    description: 'Planting native trees',
    target: '1000',
    achieved: '400',
    unit: 'Saplings',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    status: 'active',
  };
  assert.deepEqual(validateProjectForm(valid), {});

  const invalid = {
    ...valid,
    target: '0',
    achieved: '-1',
    end_date: '2025-12-01',
  };
  const errors = validateProjectForm(invalid);
  assert.ok(errors.target);
  assert.ok(errors.achieved);
  assert.ok(errors.end_date);

  const exceedsTarget = {
    ...valid,
    target: '100',
    achieved: '120',
  };
  assert.ok(validateProjectForm(exceedsTarget).achieved);
});

test('buildMonthlyCompletionSeries computes cumulative average % per month', () => {
  const projects = [
    { id: 'p1', target: 100 },
    { id: 'p2', target: 200 },
  ];
  const logs = [
    { project_id: 'p1', recorded_date: '2026-07-15', achieved_value: 20 },
    { project_id: 'p2', recorded_date: '2026-07-15', achieved_value: 100 },
    { project_id: 'p1', recorded_date: '2026-08-15', achieved_value: 60 },
  ];
  const series = buildMonthlyCompletionSeries(logs, projects);
  assert.equal(series.length, 2);
  assert.equal(series[0].Progress, 35); // (20% + 50%) / 2
  assert.equal(series[1].Progress, 55); // (60% + 50% carried forward) / 2
});

test('buildProjectHistorySeries sorts entries chronologically', () => {
  const logs = [
    { id: '2', recorded_date: '2026-09-01', achieved_value: 300, note: 'Later' },
    { id: '1', recorded_date: '2026-07-01', achieved_value: 100, note: 'Earlier' },
  ];
  const series = buildProjectHistorySeries(logs);
  assert.equal(series[0].Achieved, 100);
  assert.equal(series[1].Achieved, 300);
});
