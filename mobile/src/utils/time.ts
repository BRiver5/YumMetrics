export function formatClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatDurationLabel(totalSeconds: number): string {
  if (totalSeconds >= 3600) {
    const h = Math.round(totalSeconds / 3600);
    return `${h} hr`;
  }
  const m = Math.round(totalSeconds / 60);
  return `${m} min`;
}
