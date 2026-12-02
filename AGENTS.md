# Project Architecture

- The `/` route renders `WrappedApp` as the primary Farcaster experience while `/wrapped` remains the saved recap; keeping both preserves the existing replay flow.
- Neynar profile and activity requests stay in the existing `fetch-monthly-stats` function so the API key never reaches the browser.
- Year-to-date date bounds are defined in `supabase/functions/_shared` and reused by tests so annual stats follow one UTC boundary rule.
- Annual Wrapped snapshots are resolved through a pure shared helper so returning users keep the same yearly stats and verdict while profile counts can refresh independently.