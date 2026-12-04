const MS_PER_DAY = 86_400_000;
const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Formats a Date object as YYYY-MM-DD in local time.
 * @param {Date} [date]
 * @returns {string}
 */
export function formatTodayLocal(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into validated calendar parts, or null if invalid.
 * @param {string} isoDate
 * @returns {{ year: number, month: number, day: number, utcMs: number } | null}
 */
export function parseIsoDate(isoDate) {
  if (typeof isoDate !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day, utcMs: utcDate.getTime() };
}

function getBirthdayUtcMs(year, birthMonth, birthDay) {
  const candidate = new Date(Date.UTC(year, birthMonth - 1, birthDay));
  if (candidate.getUTCMonth() !== birthMonth - 1) {
    // Handle Feb 29 on non-leap years as Feb 28
    return Date.UTC(year, 1, 28);
  }
  return candidate.getTime();
}

/**
 * Calculates exact calendar age and summary breakdowns between two YYYY-MM-DD dates.
 * @param {string} birthDateStr
 * @param {string} asOfDateStr
 * @returns {{ ok: true, age: object } | { ok: false, error: string }}
 */
export function calculateAge(birthDateStr, asOfDateStr) {
  if (!birthDateStr || !asOfDateStr) {
    return { ok: false, error: 'Please select both dates.' };
  }

  const birth = parseIsoDate(birthDateStr);
  const asOf = parseIsoDate(asOfDateStr);
  if (!birth || !asOf) {
    return { ok: false, error: 'Please enter valid calendar dates.' };
  }

  if (birth.utcMs > asOf.utcMs) {
    return { ok: false, error: 'Date of birth cannot be after the target date.' };
  }

  let years = asOf.year - birth.year;
  let months = asOf.month - birth.month;
  let days = asOf.day - birth.day;

  if (days < 0) {
    const prevMonthDays = new Date(Date.UTC(asOf.year, asOf.month - 1, 0)).getUTCDate();
    days += prevMonthDays;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.round((asOf.utcMs - birth.utcMs) / MS_PER_DAY);
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingWeekDays = totalDays % 7;
  const totalMonths = years * 12 + months;

  let nextBirthdayUtc = getBirthdayUtcMs(asOf.year, birth.month, birth.day);
  if (nextBirthdayUtc < asOf.utcMs) {
    nextBirthdayUtc = getBirthdayUtcMs(asOf.year + 1, birth.month, birth.day);
  }

  const daysUntilBirthday = Math.round((nextBirthdayUtc - asOf.utcMs) / MS_PER_DAY);
  const nextBirthdayWeekday = WEEKDAYS[new Date(nextBirthdayUtc).getUTCDay()];

  return {
    ok: true,
    age: {
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      remainingWeekDays,
      totalDays,
      daysUntilBirthday,
      nextBirthdayWeekday,
      isBirthday: daysUntilBirthday === 0,
    },
  };
}
