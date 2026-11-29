export interface FarcasterAccountCounts {
  followerCount: number | null;
  followingCount: number | null;
}

const readCount = (value: unknown): number | null => {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    return null;
  }

  return value;
};

export const getFarcasterAccountCounts = (profile: unknown): FarcasterAccountCounts => {
  if (!profile || typeof profile !== 'object') {
    return { followerCount: null, followingCount: null };
  }

  const record = profile as Record<string, unknown>;
  return {
    followerCount: readCount(record.follower_count),
    followingCount: readCount(record.following_count),
  };
};