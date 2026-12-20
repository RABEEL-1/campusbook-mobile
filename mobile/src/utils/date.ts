export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function formatWeekdayDay(isoDate: string): { weekday: string; dayNum: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const weekday = dt.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
  return { weekday, dayNum: String(d || 1) };
}

export function formatTimeHM(timeStr: string): string {
  if (!timeStr) return '';
  return timeStr.slice(0, 5);
}

export function formatRelativeTime(isoDateTime: string): string {
  const ts = Date.parse(isoDateTime.endsWith('Z') ? isoDateTime : `${isoDateTime}Z`);
  if (Number.isNaN(ts)) return isoDateTime;
  const diffMin = Math.round((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  return `${diffDay}d ago`;
}

export function getTomorrowIsoDate(): string {
  const dt = new Date(Date.now() + 86400000);
  return dt.toISOString().slice(0, 10);
}
