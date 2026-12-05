export function formatAmount(value: number): string {
  if (!Number.isFinite(value)) return '0';
  if (Math.abs(value) < 0.0005) return '0';
  if (Math.abs(value) >= 1000000) {
    return `${(value / 1000000).toFixed(2)}M`;
  }
  if (Math.abs(value) >= 10000) {
    return `${(value / 1000).toFixed(2)}k`;
  }
  const rounded = Math.round(value * 100) / 100;
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  if (Math.abs(rounded) >= 100) {
    return rounded.toFixed(1);
  }
  return rounded.toFixed(2).replace(/\.?0+$/, '');
}

export function formatDuration(ms: number): string {
  const clamped = Math.max(0, ms);
  if (clamped < 1000) {
    return `${Math.round(clamped)}ms`;
  }
  return `${(clamped / 1000).toFixed(2)}s`;
}

export function formatClockTime(date: Date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}
