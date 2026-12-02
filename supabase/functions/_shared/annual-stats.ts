export interface AnnualStatsRecord {
  stats: Record<string, unknown>;
  judgment: Record<string, unknown> | null;
  user_data: Record<string, unknown> | null;
  energy_result?: Record<string, unknown> | null;
}

export function getPersistedAnnualResult(
  record: AnnualStatsRecord | null,
  refreshedUser: Record<string, unknown> | null,
) {
  if (!record) return null;

  return {
    stats: {
      ...record.stats,
      judgment: record.judgment ?? record.stats.judgment ?? null,
    },
    user: refreshedUser ?? record.user_data,
    energy_result: record.energy_result ?? null,
  };
}