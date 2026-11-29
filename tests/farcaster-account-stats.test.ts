import { describe, expect, it } from 'bun:test';
import { getFarcasterAccountCounts } from '../src/lib/farcaster-account-stats';

describe('getFarcasterAccountCounts', () => {
  it('preserves Neynar follower and following counts exactly', () => {
    expect(getFarcasterAccountCounts({ follower_count: 2841, following_count: 317 })).toEqual({
      followerCount: 2841,
      followingCount: 317,
    });
  });

  it('shows missing or invalid account counts as unavailable rather than inventing values', () => {
    expect(getFarcasterAccountCounts({ follower_count: -1, following_count: 'many' })).toEqual({
      followerCount: null,
      followingCount: null,
    });
    expect(getFarcasterAccountCounts(null)).toEqual({ followerCount: null, followingCount: null });
  });
});