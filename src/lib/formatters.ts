/**
 * Formatting helpers for crowd analytics metrics, dwell durations, and site-timezone timestamps.
 */

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

/**
 * Formats decimal minutes into human-readable card style (e.g. 8.5 -> "08min 30sec").
 */
export function formatDwellCard(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes) || minutes < 0) {
    return '—';
  }
  const totalSeconds = Math.round(minutes * 60);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}hr ${String(mins).padStart(2, '0')}min`;
  }
  return `${String(mins).padStart(2, '0')}min ${String(secs).padStart(2, '0')}sec`;
}

/**
 * Formats decimal minutes into compact HH:MM table display (e.g. 20 -> "00:20").
 */
export function formatDwellTable(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes) || minutes < 0) {
    return '—';
  }
  const totalMinutes = Math.round(minutes);
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function formatTime12h(utcMs: number | null | undefined, timeZone = 'UTC'): string {
  if (utcMs === null || utcMs === undefined || Number.isNaN(utcMs)) {
    return '—';
  }
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(utcMs));
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(utcMs));
  }
}

export function formatHourTick(utcMs: number, timeZone = 'UTC'): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(utcMs));
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(utcMs));
  }
}

export function formatAlertTimestamp(utcMs: number, timeZone = 'UTC'): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      month: 'long',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date(utcMs));

    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((p) => p.type === type)?.value ?? '';
    return `${get('month')} ${get('day')} ${get('year')}  ${get('hour')}:${get('minute')}`;
  } catch {
    return new Date(utcMs).toISOString().slice(0, 16).replace('T', '  ');
  }
}

export function capitalize(value: string): string {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}
