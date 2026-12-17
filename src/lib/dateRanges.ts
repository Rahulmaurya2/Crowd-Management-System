export type DateRangePreset = 'today' | 'yesterday' | 'last7days';

export interface UtcWindow {
  fromUtc: number;
  toUtc: number;
}

const MS_PER_DAY = 86_400_000;

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function getZonedParts(utcMs: number, timeZone: string): ZonedParts {
  const safeTz = timeZone || 'UTC';
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date(utcMs));
  const num = (type: Intl.DateTimeFormatPartTypes): number => {
    const raw = parts.find((p) => p.type === type)?.value ?? '0';
    return Number.parseInt(raw, 10);
  };

  // Intl hour12:false can emit 24 at midnight in some locales; normalize to 0.
  const rawHour = num('hour');
  return {
    year: num('year'),
    month: num('month'),
    day: num('day'),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: num('minute'),
    second: num('second'),
  };
}

/**
 * Converts a wall-clock midnight (YYYY-MM-DD 00:00:00.000) in `timeZone` to UTC epoch millis.
 * Uses a two-pass offset adjustment so DST transitions resolve accurately.
 */
function zonedMidnightToUtc(year: number, month: number, day: number, timeZone: string): number {
  const targetAsUtc = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
  const firstGuessParts = getZonedParts(targetAsUtc, timeZone);
  const firstGuessLocalAsUtc = Date.UTC(
    firstGuessParts.year,
    firstGuessParts.month - 1,
    firstGuessParts.day,
    firstGuessParts.hour,
    firstGuessParts.minute,
    firstGuessParts.second,
    0,
  );
  const offsetMs = firstGuessLocalAsUtc - targetAsUtc;
  const refinedUtc = targetAsUtc - offsetMs;

  const verifyParts = getZonedParts(refinedUtc, timeZone);
  const verifyLocalAsUtc = Date.UTC(
    verifyParts.year,
    verifyParts.month - 1,
    verifyParts.day,
    verifyParts.hour,
    verifyParts.minute,
    verifyParts.second,
    0,
  );
  const residualOffset = verifyLocalAsUtc - targetAsUtc;
  return refinedUtc - residualOffset;
}

/**
 * Returns `[fromUtc, toUtc]` in UTC epoch millis anchored to `timeZone`.
 * Rounded to the current minute so RTK Query cache keys stay stable between brief re-renders.
 */
export function getDateRangeUtc(
  preset: DateRangePreset,
  timeZone = 'UTC',
  nowMs = Date.now(),
): UtcWindow {
  let safeTz = timeZone;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: safeTz });
  } catch {
    safeTz = 'UTC';
  }

  // Snap "now" to the current minute to avoid cache busting on every millisecond
  const snappedNow = Math.floor(nowMs / 60_000) * 60_000;
  const todayParts = getZonedParts(snappedNow, safeTz);
  const todayStartUtc = zonedMidnightToUtc(
    todayParts.year,
    todayParts.month,
    todayParts.day,
    safeTz,
  );

  switch (preset) {
    case 'today':
      return {
        fromUtc: todayStartUtc,
        toUtc: Math.max(snappedNow, todayStartUtc + 60_000),
      };
    case 'yesterday': {
      const yDate = new Date(Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day - 1));
      const yStart = zonedMidnightToUtc(
        yDate.getUTCFullYear(),
        yDate.getUTCMonth() + 1,
        yDate.getUTCDate(),
        safeTz,
      );
      return {
        fromUtc: yStart,
        toUtc: todayStartUtc - 1,
      };
    }
    case 'last7days': {
      const sDate = new Date(Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day - 6));
      const sStart = zonedMidnightToUtc(
        sDate.getUTCFullYear(),
        sDate.getUTCMonth() + 1,
        sDate.getUTCDate(),
        safeTz,
      );
      return {
        fromUtc: sStart,
        toUtc: Math.max(snappedNow, todayStartUtc + 60_000),
      };
    }
  }
}

export function getPreviousComparisonWindow(window: UtcWindow): UtcWindow {
  return {
    fromUtc: window.fromUtc - MS_PER_DAY,
    toUtc: window.toUtc - MS_PER_DAY,
  };
}
