import { describe, expect, it } from 'bun:test';
import { getPersistedAnnualResult } from '../supabase/functions/_shared/annual-stats';

describe('getPersistedAnnualResult', () => {
  it('returns the saved annual stats and verdict unchanged while using refreshed profile counts', () => {
    const savedStats = { totalCasts: 418, replies: 92, likesReceived: 1204 };
    const savedJudgment = { score: 87, isNice: true, badge: 'Community Angel' };
    const refreshedUser = { fid: 456, username: 'winterfox', follower_count: 2841, following_count: 317 };

    expect(getPersistedAnnualResult({
      stats: savedStats,
      judgment: savedJudgment,
      user_data: { fid: 456, username: 'winterfox', follower_count: 2750, following_count: 300 },
      energy_result: null,
    }, refreshedUser)).toEqual({
      stats: { ...savedStats, judgment: savedJudgment },
      user: refreshedUser,
      energy_result: null,
    });
  });

  it('returns null when the user has no saved annual snapshot yet', () => {
    expect(getPersistedAnnualResult(null, { fid: 456, username: 'winterfox' })).toBeNull();
  });
});