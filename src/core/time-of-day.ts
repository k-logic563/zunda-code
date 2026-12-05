export const timesOfDay = ['MORNING', 'DAYTIME', 'EVENING', 'NIGHT'] as const;
export type TimeOfDay = (typeof timesOfDay)[number];

export function isTimeOfDay(value: unknown): value is TimeOfDay {
  return timesOfDay.some((time) => time === value);
}

export function timeOfDay(date: Date): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return 'MORNING';
  if (hour >= 11 && hour < 17) return 'DAYTIME';
  if (hour >= 17 && hour < 20) return 'EVENING';
  return 'NIGHT';
}

export function nextTimeBoundaryMs(date: Date): number {
  const hour = date.getHours();
  const nextHour =
    hour < 5 ? 5 : hour < 11 ? 11 : hour < 17 ? 17 : hour < 20 ? 20 : 29;
  const boundary = new Date(date);
  boundary.setHours(nextHour, 0, 0, 0);
  return Math.max(1, boundary.getTime() - date.getTime());
}
