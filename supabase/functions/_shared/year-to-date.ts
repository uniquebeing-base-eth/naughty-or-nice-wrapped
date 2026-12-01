const formatUtcDate = (date: Date): string =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);

export const getYearToDateBounds = (now: Date = new Date()) => {
  const end = new Date(now.getTime());
  const year = end.getUTCFullYear();
  const start = new Date(Date.UTC(year, 0, 1));

  return {
    start,
    end,
    year,
    periodLabel: `${formatUtcDate(start)} – ${formatUtcDate(end)}, ${year}`,
  };
};