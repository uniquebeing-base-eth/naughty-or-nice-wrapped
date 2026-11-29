# Project Architecture

- The `/` route renders `WrappedApp` as the primary Farcaster experience while `/wrapped` remains the saved recap; keeping both preserves the existing replay flow.
- Neynar profile and activity requests stay in the existing `fetch-monthly-stats` function so the API key never reaches the browser.