// IST (Asia/Kolkata) date and time helpers shared across all booking,
// slot-sync, and payment paths so today's expired time slots are never
// treated as bookable even when the host runs in UTC.

const IST_TZ = 'Asia/Kolkata';

const dateFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: IST_TZ,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export const todayIST = () => dateFmt.format(new Date());

export const nowTimeIST = () => timeFmt.format(new Date());

export const plusDaysIST = (days, baseDateStr = todayIST()) => {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().split('T')[0];
};

// Returns true once a slot's date is in the past OR (on today's IST date)
// its startTime has already started / passed. Future dates always return false.
export const isPastSlot = (dateStr, startTime) => {
  if (!dateStr) return true;
  const today = todayIST();
  if (dateStr < today) return true;
  if (dateStr > today) return false;
  if (!startTime) return false;
  return startTime <= nowTimeIST();
};
