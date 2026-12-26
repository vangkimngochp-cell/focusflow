function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatGCalDate(d: Date): string {
  return (
    `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}` +
    `T${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`
  );
}

export interface GCalEventParams {
  title: string;
  startDate: Date;
  durationMinutes: number;
  details?: string;
}

/**
 * Direct Zero-OAuth Google Calendar URL builder targeting Asia/Ho_Chi_Minh.
 * Opens directly inside the Google Calendar app on iPhone when installed.
 */
export function buildGoogleCalendarUrl({
  title,
  startDate,
  durationMinutes,
  details = '',
}: GCalEventParams): string {
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const dates = `${formatGCalDate(startDate)}/${formatGCalDate(endDate)}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details,
    ctz: 'Asia/Ho_Chi_Minh',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function openGoogleCalendar(params: GCalEventParams) {
  const url = buildGoogleCalendarUrl(params);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function parseLocalDateTime(dateTimeISO: string): Date {
  // Expected YYYY-MM-DDTHH:mm
  const [datePart, timePart = '07:30'] = dateTimeISO.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);
}

export function getNextOccurrenceOfTime(hhmm: string): Date {
  const [hh, mm] = hhmm.split(':').map(Number);
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hh || 0,
    mm || 0,
    0
  );
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}
