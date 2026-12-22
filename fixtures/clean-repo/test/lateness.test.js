import assert from 'node:assert/strict';
import test from 'node:test';
import { lateness } from '../lateness.js';

test('counts a bus as late after 3 minutes', () => {
  const [r] = lateness([{ route: '1', due: '08:00', came: '08:03' }, { route: '1', due: '08:10', came: '08:14' }]);
  assert.deepEqual(r, { route: '1', buses: 2, late: 1, share: 50 });
});

test('counts across midnight', () => {
  const late = (due, came) => lateness([{ route: '1', due, came }])[0].late;
  assert.equal(late('23:58', '00:05'), 1);
  assert.equal(late('00:01', '23:59'), 0);
});

test('puts the worst route first', () => {
  const out = lateness([{ route: 'a', due: '08:00', came: '08:00' }, { route: 'b', due: '08:00', came: '08:30' }]);
  assert.equal(out[0].route, 'b');
});
