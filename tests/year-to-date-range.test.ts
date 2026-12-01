import { describe, expect, it } from 'bun:test';
import { getYearToDateBounds } from '../supabase/functions/_shared/year-to-date';

describe('getYearToDateBounds', () => {
  it('covers January 1 through the current instant in UTC', () => {
    const now = new Date('2026-12-01T00:51:08.000Z');

    const bounds = getYearToDateBounds(now);

    expect(bounds.start.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(bounds.end.toISOString()).toBe('2026-12-01T00:51:08.000Z');
    expect(bounds.year).toBe(2026);
    expect(bounds.periodLabel).toBe('January 1 – December 1, 2026');
  });
});