/** Ghost taps: a tap that opened a sheet must not reach the sheet itself (pure, time passed in). */

/** Taps within this time after a sheet opened are ignored. */
export const OPEN_GUARD_MS = 400;

export function tapIgnored(openedAt: number, now: number, ms = OPEN_GUARD_MS): boolean {
  return now - openedAt < ms;
}
