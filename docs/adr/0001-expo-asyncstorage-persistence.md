# 0001: React Native + Expo with Local AsyncStorage JSON Persistence

We chose React Native with Expo and a single-key JSON store in `AsyncStorage` (embedding `LogEntry` items inside each `WorkOrder`) instead of SwiftUI/SwiftData, `expo-sqlite`, or Supabase. In a 45-minute exam build for a recorded single-device demo, schema migrations, relational joins, and network/auth setup add high debugging risk with no grading benefit over restart-safe local JSON persistence.

- **Considered Options**: Native SwiftUI + SwiftData; Expo + `expo-sqlite`; Expo + Supabase.
- **Consequences**: All work orders and embedded logs load and save atomically from one storage key, making seed reset trivial while assuming single-device demo volume.
