import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAge, parseIsoDate } from './ageCalculator.js';

test('parseIsoDate validates calendar dates strictly', () => {
  assert.deepEqual(parseIsoDate('2024-02-29'), {
    year: 2024,
    month: 2,
    day: 29,
    utcMs: Date.UTC(2024, 1, 29),
  });
  assert.equal(parseIsoDate('2023-02-29'), null);
  assert.equal(parseIsoDate('invalid'), null);
});

test('calculateAge computes exact years, months, days and totals', () => {
  const res = calculateAge('2000-01-15', '2026-12-04');
  assert.equal(res.ok, true);
  assert.equal(res.age.years, 26);
  assert.equal(res.age.months, 10);
  assert.equal(res.age.days, 19);
  assert.equal(res.age.totalMonths, 322);
  assert.equal(res.age.isBirthday, false);
  assert.equal(res.age.daysUntilBirthday, 42);
  assert.equal(res.age.nextBirthdayWeekday, 'Friday');
});

test('calculateAge handles birthdays and leap-day births', () => {
  const birthday = calculateAge('1995-12-04', '2026-12-04');
  assert.equal(birthday.ok, true);
  assert.equal(birthday.age.years, 31);
  assert.equal(birthday.age.months, 0);
  assert.equal(birthday.age.days, 0);
  assert.equal(birthday.age.isBirthday, true);
  assert.equal(birthday.age.daysUntilBirthday, 0);

  const leapBefore = calculateAge('2000-02-29', '2025-02-28');
  assert.equal(leapBefore.ok, true);
  assert.equal(leapBefore.age.years, 24);
  assert.equal(leapBefore.age.months, 11);
  assert.equal(leapBefore.age.days, 30);

  const leapOn = calculateAge('2000-02-29', '2025-03-01');
  assert.equal(leapOn.ok, true);
  assert.equal(leapOn.age.years, 25);
  assert.equal(leapOn.age.months, 0);
  assert.equal(leapOn.age.days, 0);
});

test('calculateAge rejects future birth dates and missing inputs', () => {
  assert.equal(calculateAge('', '2026-12-04').ok, false);
  const future = calculateAge('2027-01-01', '2026-12-04');
  assert.equal(future.ok, false);
});
