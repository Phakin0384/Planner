/**
 * Scheduling helpers — decide which tasks occur on a given day.
 *
 * Dates are handled as 'YYYY-MM-DD' strings (matching what Postgres returns
 * for `date` columns), which compare correctly with < / === and sidestep
 * timezone drift from JS Date math.
 */

/** Format a JS Date as a local 'YYYY-MM-DD' string. */
export function ymd(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse a 'YYYY-MM-DD' string into a local Date at midnight. */
export function parseYmd(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Does this task occur on the given date?
 * @param task    a row from `tasks` (recurrence, start_date, scheduled_date, weekdays)
 * @param dateStr target date as 'YYYY-MM-DD'
 */
export function taskOccursOn(task, dateStr) {
  // Never before the task exists.
  if (dateStr < task.start_date) return false;

  switch (task.recurrence) {
    case 'once':
      return task.scheduled_date === dateStr;
    case 'weekly':
      return (
        Array.isArray(task.weekdays) &&
        task.weekdays.includes(parseYmd(dateStr).getDay())
      );
    case 'daily':
    default:
      return true;
  }
}

/** The 7 days (Sunday first) of the week containing `date`. */
export function weekOf(date) {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

/**
 * A 6x7 = 42-day grid for the month containing `date`, starting on the
 * Sunday on or before the 1st — the standard month-calendar layout.
 * Includes trailing/leading days from adjacent months.
 */
export function monthGrid(date) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

/** Return a new Date `n` months from `date` (n may be negative). */
export function addMonths(date, n) {
  return new Date(date.getFullYear(), date.getMonth() + n, 1);
}
