// Display helpers for the stratigraphic core. No floats in any on-chain value;
// these only format integer years and derive layout positions client-side.

export function formatYear(year: number): string {
  const y = Math.trunc(year);
  if (y < 0) return `${Math.abs(y).toLocaleString('en-US')} BCE`;
  if (y === 0) return 'year 0';
  return `${y.toLocaleString('en-US')} CE`;
}

export function formatYearShort(year: number): string {
  const y = Math.trunc(year);
  if (y < 0) return `${Math.abs(y)} BCE`;
  return `${y} CE`;
}

// Map a year onto a 0..1 depth within the span of a timeline's events.
// Recent (max year) sits at the top (depth 0), ancient (min year) at the
// bottom (depth 1), so the column reads recent-at-top to ancient-at-bottom.
export function depthOf(year: number, minYear: number, maxYear: number): number {
  if (maxYear === minYear) return 0.5;
  return (maxYear - year) / (maxYear - minYear);
}

// Year span as a human label, for the survey header of each core.
export function spanLabel(minYear: number, maxYear: number): string {
  if (minYear === maxYear) return formatYearShort(minYear);
  return `${formatYearShort(minYear)} to ${formatYearShort(maxYear)}`;
}

export const shortAddr = (a: string, lead = 6, tail = 4): string => {
  const s = String(a ?? '');
  if (s.length <= lead + tail + 1) return s;
  return `${s.slice(0, lead)}\u2026${s.slice(-tail)}`;
};

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
