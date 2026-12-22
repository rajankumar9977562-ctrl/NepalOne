# NepalOne — Android Project

Open the `android/` directory directly in **Android Studio** (Ladybug or newer recommended) to run Gradle sync, unit tests, and debug/release builds.

## First-Time Gradle Wrapper Setup (If `gradlew` Is Missing or Permission Denied)

`gradle/wrapper/gradle-wrapper.properties` is preconfigured for **Gradle 8.10.2** (compatible with AGP 8.7.3).
If the executable wrapper script is not yet generated on your machine, run one of the following inside `android/`:

- **Android Studio:** Open `android/` and let Gradle Sync finish, or run **File > Sync Project with Gradle Files**.
- **Command line (Gradle installed):**
  ```bash
  gradle wrapper --gradle-version 8.10.2
  chmod +x gradlew
  ```

If macOS/Linux prints `Permission denied` when running `./gradlew`, grant execute permission once:

```bash
chmod +x gradlew
```

## Build & Verification Commands

```bash
./gradlew clean testDebugUnitTest
./gradlew assembleDebug
./gradlew assembleRelease
```

## Optional Local Configuration

No API key or paid billing is required to build or run NepalOne offline features. Add non-committed environment values to `android/local.properties` only when connecting a real backend later:

```properties
API_BASE_URL=https://api.example.com/
```

## Font Assets

Place the following `.ttf` assets under `app/src/main/res/font/` and wire them in `Type.kt`:
- `plus_jakarta_sans_regular.ttf` / `medium` / `semibold` / `bold`
- `noto_sans_devanagari_regular.ttf` / `medium` / `semibold` / `bold`
