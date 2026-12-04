import { useState } from 'react';
import { calculateAge, formatTodayLocal } from '../ageCalculator.js';

function AgeCalculator() {
  const [birthDate, setBirthDate] = useState('2000-01-01');
  const [asOfDate, setAsOfDate] = useState(() => formatTodayLocal());

  const result = calculateAge(birthDate, asOfDate);

  const handleReset = () => {
    setBirthDate('');
    setAsOfDate(formatTodayLocal());
  };

  return (
    <section className="calculator age-calculator" aria-label="Age Calculator">
      <header className="calculator-header">
        <span className="calculator-title">Age Calculator</span>
        <button
          type="button"
          className="backspace-btn"
          onClick={handleReset}
        >
          Reset
        </button>
      </header>

      <div className="age-inputs">
        <label className="age-field">
          <span className="age-label">Date of Birth</span>
          <input
            type="date"
            className="age-date-input"
            value={birthDate}
            max={asOfDate || undefined}
            onChange={(e) => setBirthDate(e.target.value)}
          />
        </label>

        <label className="age-field">
          <div className="age-label-row">
            <span className="age-label">Age As Of</span>
            <button
              type="button"
              className="today-btn"
              onClick={() => setAsOfDate(formatTodayLocal())}
            >
              Today
            </button>
          </div>
          <input
            type="date"
            className="age-date-input"
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
          />
        </label>
      </div>

      {!result.ok ? (
        <div className="display age-message" role="status" aria-live="polite">
          <p className="age-error">{result.error}</p>
        </div>
      ) : (
        <div className="age-results" role="status" aria-live="polite">
          <div className="age-primary-grid">
            <div className="age-stat age-stat--highlight">
              <span className="age-stat-value">{result.age.years}</span>
              <span className="age-stat-unit">
                {result.age.years === 1 ? 'Year' : 'Years'}
              </span>
            </div>
            <div className="age-stat">
              <span className="age-stat-value">{result.age.months}</span>
              <span className="age-stat-unit">
                {result.age.months === 1 ? 'Month' : 'Months'}
              </span>
            </div>
            <div className="age-stat">
              <span className="age-stat-value">{result.age.days}</span>
              <span className="age-stat-unit">
                {result.age.days === 1 ? 'Day' : 'Days'}
              </span>
            </div>
          </div>

          <div className="age-summary">
            <div className="age-summary-row">
              <span>Total Months</span>
              <strong>
                {result.age.totalMonths.toLocaleString()} mo {result.age.days} d
              </strong>
            </div>
            <div className="age-summary-row">
              <span>Total Weeks</span>
              <strong>
                {result.age.totalWeeks.toLocaleString()} wk {result.age.remainingWeekDays} d
              </strong>
            </div>
            <div className="age-summary-row">
              <span>Total Days</span>
              <strong>{result.age.totalDays.toLocaleString()} days</strong>
            </div>
            <div className="age-summary-row">
              <span>Next Birthday</span>
              <strong>
                {result.age.isBirthday
                  ? `Today (${result.age.nextBirthdayWeekday})!`
                  : `${result.age.daysUntilBirthday} ${result.age.daysUntilBirthday === 1 ? 'day' : 'days'} (${result.age.nextBirthdayWeekday})`}
              </strong>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AgeCalculator;
