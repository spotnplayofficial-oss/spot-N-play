// IST (Asia/Kolkata) time helpers so client slot filtering matches server rules
// regardless of visitor timezone or browser clock formatting.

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

export const isPastSlot = (dateStr, startTime) => {
  if (!dateStr) return true;
  const today = todayIST();
  if (dateStr < today) return true;
  if (dateStr > today) return false;
  if (!startTime) return false;
  return startTime <= nowTimeIST();
};
