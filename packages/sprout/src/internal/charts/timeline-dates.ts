export const timelineZoomNames = ['week', 'month', 'quarter'] as const;

export type TimelineZoom = (typeof timelineZoomNames)[number];

export interface TimelineRange {
  start: string;
  end: string;
}

export const DAY = 86_400_000;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const utc = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date.getTime();
};

const parts = (date: string) => {
  const match = DATE.exec(date);
  const [year, month, day] = match ? [Number(match[1]), Number(match[2]) - 1, Number(match[3])] : [];
  if (year === undefined || month === undefined || day === undefined)
    throw new RangeError(`Not a YYYY-MM-DD date: ${date}`);
  const time = utc(year, month, day);
  const check = new Date(time);
  if (check.getUTCMonth() !== month || check.getUTCDate() !== day) throw new RangeError(`Not a calendar date: ${date}`);
  return { year, month, day, time };
};

export const isCalendarDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !DATE.test(value)) return false;
  try {
    parts(value);
    return true;
  } catch {
    return false;
  }
};

export const dayTime = (date: string) => parts(date).time;

export const dayString = (time: number) => {
  const date = new Date(time);
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export function timelineRange(zoom: TimelineZoom, from: string, weekStartsOn: 0 | 1 = 1): TimelineRange {
  const { year, month, time } = parts(from);
  if (zoom === 'week') {
    const offset = (new Date(time).getUTCDay() - weekStartsOn + 7) % 7;
    const start = time - offset * DAY;
    return { start: dayString(start), end: dayString(start + 6 * DAY) };
  }
  const first = zoom === 'month' ? month : month - (month % 3);
  const months = zoom === 'month' ? 1 : 3;
  return { start: dayString(utc(year, first, 1)), end: dayString(utc(year, first + months, 0)) };
}

export function shiftTimeline(zoom: TimelineZoom, from: string, step: -1 | 1, weekStartsOn: 0 | 1 = 1): string {
  const { start } = timelineRange(zoom, from, weekStartsOn);
  const { year, month, time } = parts(start);
  if (zoom === 'week') return dayString(time + step * 7 * DAY);
  return dayString(utc(year, month + step * (zoom === 'month' ? 1 : 3), 1));
}

export const plainSpaces = (text: string) => text.replaceAll(/[\u2009\u202f]/g, ' ');

export function timelineTitle(zoom: TimelineZoom, from: string, weekStartsOn: 0 | 1 = 1, locale?: string) {
  const range = timelineRange(zoom, from, weekStartsOn);
  const start = parts(range.start);
  if (zoom === 'quarter') return `Q${Math.floor(start.month / 3) + 1} ${start.year}`;
  if (zoom === 'month')
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(start.time);
  return plainSpaces(
    new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).formatRange(start.time, dayTime(range.end)),
  );
}

const clocks = new Map<string, Intl.DateTimeFormat>();

export function wallClock(time: number, timeZone?: string) {
  const key = timeZone ?? '';
  let clock = clocks.get(key);
  if (!clock) {
    clock = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    clocks.set(key, clock);
  }
  const part = Object.fromEntries(clock.formatToParts(time).map(item => [item.type, Number(item.value)]));
  const seconds = ((part.hour ?? 0) * 60 + (part.minute ?? 0)) * 60 + (part.second ?? 0);
  return (
    utc(part.year ?? 1970, (part.month ?? 1) - 1, part.day ?? 1) + seconds * 1000 + (((time % 1000) + 1000) % 1000)
  );
}

export const timelineToday = (timeZone?: string, now = Date.now()) =>
  dayString(Math.floor(wallClock(now, timeZone) / DAY) * DAY);
