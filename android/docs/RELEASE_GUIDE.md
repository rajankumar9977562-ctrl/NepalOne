# NepalOne — Final QA, Security & Google Play Release Guide (`0.1.0-rc1`)

> **Honest Release Status:** **NOT YET READY FOR PUBLIC GOOGLE PLAY PRODUCTION.**  
> The React/TypeScript web preview builds cleanly (`npm run build` and `tsc --noEmit`). The native Android codebase under `/android` is architecturally complete for Phases 1–10 and hardened for release prep, **but Java/Gradle/Android SDK are unavailable in this sandbox**, so Gradle compilation, JUnit execution, and Compose UI/instrumented tests have **not** been executed here. Additionally, Google Play now mandates **targetSdk / compileSdk 36 (Android 16)** for new apps, whereas `/android/app/build.gradle.kts` is currently pinned to **API 35**.

---

## 1. Project Structure Overview

```text
/android
├── app/
│   ├── build.gradle.kts              # AGP 8.7.3, compileSdk/targetSdk 35 (upgrade to 36 before Play upload), R8 enabled
│   ├── proguard-rules.pro            # Keep rules for Serialization, Retrofit/OkHttp, Room, Coroutines; strips Log.d/v
│   └── src/
│       ├── main/
│       │   ├── AndroidManifest.xml   # Minimal perms (INTERNET, ACCESS_NETWORK_STATE), usesCleartextTraffic="false"
│       │   ├── java/com/nepalone/app/
│       │   │   ├── MainActivity.kt & NepalOneApplication.kt
│       │   │   ├── core/             # database (Room v5), datastore, di (Hilt), design system, navigation, network
│       │   │   └── feature/          # splash, onboarding, dashboard, subjects, chapters, mocktest, loksewa,
│       │   │                         # analytics, vacancy, library, search, assistant, profile, settings
│       │   └── res/                  # drawable, mipmap-anydpi-v26 adaptive icons, values, values-ne, xml backup rules
│       └── test/java/com/nepalone/app/
│           ├── AnalyticsAndVacancyTest.kt
│           ├── ChatViewModelTest.kt
│           ├── CurriculumRepositoryImplTest.kt
│           ├── DashboardViewModelTest.kt
│           ├── LearningTrackRepositoryImplTest.kt
│           ├── LibraryAndSearchTest.kt
│           ├── MainDispatcherRule.kt
│           ├── MembershipAndSettingsTest.kt
│           └── MockTestEngineTest.kt
├── docs/
│   ├── PRIVACY_POLICY_DRAFT.md       # Draft only — legal review required
│   ├── TERMS_AND_CONDITIONS_DRAFT.md # Draft only — legal review required
│   └── RELEASE_GUIDE.md              # This document
├── gradle/
│   ├── libs.versions.toml            # Version catalog (AGP 8.7.3, Kotlin 2.0.21, Room 2.6.1, Hilt 2.52, Compose BOM 2024.12.01)
│   └── wrapper/gradle-wrapper.properties # Gradle 8.10.2
└── README.md
```

---

## 2. Testing Report

### A. Executed in This Environment (Web Preview Only)
- `npm run build` (`vite build`) — **Verified passing** after Phase 10 and re-verified after Prompt 11 updates.
- `npm run lint` (`tsc --noEmit`) — **Verified passing** with zero TypeScript errors.
- Static secret/URL grep scan across `android/` and `src/` — **Zero exposed API keys, private keys, passwords, or cleartext `http://` app endpoints.**

### B. Required Locally in Android Studio / Device / Emulator (NOT Executed Here)

| Area | Modules / Checks | Status |
| --- | --- | --- |
| Core Flows | Splash, Onboarding, Home Dashboard, 5-tab Bottom Navigation | Pending local Android run |
| Learning | Subjects, Chapters, Topics, Subtopics, 10-section Learning screen | Pending local Android run |
| Exam Prep | Question Bank (140 bilingual Demo Qs), Smart Mock Tests (timer, auto-submit, resume, palette, `-20%` negative marking) | Pending local Android run |
| Tracks | Loksewa (Kharidar/Nayab Subba/Section Officer), Banking, Education, Security Forces (Army/Police/APF) | Pending local Android run |
| Tools | Study Analytics (Timer, Goal, Charts, Empty States), Vacancy Center (Demo), Digital Library, `PdfRenderer` PDF Reader, 8-pool Smart Search, Demo AI Assistant, Profile, Membership (`Preview Pro`), Settings | Pending local Android run |
| Automated Unit Tests | 9 test classes under `app/src/test/` | Written; **not yet run** (no JVM/Gradle here) |
| Instrumented UI / DB Tests | `app/src/androidTest/` directory | **Not yet created** — add `MigrationTestHelper` & Compose UI tests before production |
| UI Matrix | Phone, Foldable/Tablet, Dark/Light themes, English/Nepali scripts, TalkBack/accessibility, Font scaling, Configuration changes/rotation | Pending local device/emulator matrix |

---

## 3. Database Audit (Room v5 — `nepalone.db`)

- **Schema Export:** `exportSchema = true` with KSP `room.schemaLocation = "$projectDir/schemas"` is configured. Note: `schemas/` JSON files are generated on the first local Gradle/KSP compile and should be committed to Git.
- **Foreign Keys & Indices:**
  - `CurriculumEntities.kt` and `ExamAndLoksewaEntities.kt` use `ForeignKey.CASCADE`.
  - `AnalyticsAndVacancyEntities.kt` uses `ForeignKey.RESTRICT`.
  - `LibraryAndSearchEntities.kt` indexes `last_opened_epoch_ms`, `is_favorite`, `is_saved`, unique `(document_id, page_number)`, and unique `query_text`.
  - **Gap noted:** `DocumentBookmarkEntity.documentId` does **not** yet declare an explicit `ForeignKey` to `LibraryDocumentEntity.id` with `CASCADE`. Add this in a future proper Room migration (along with DAO cleanup checks) so deleted documents never leave orphaned bookmarks.
- **CRITICAL Migration Risk:** `DatabaseModule.kt` currently calls `.fallbackToDestructiveMigration()`.
  - **Must fix before public launch:** Replace `.fallbackToDestructiveMigration()` with explicit `Migration(1, 2)` … `Migration(5, 6)` objects and test them with `androidx.room.testing.MigrationTestHelper` so real user study history, mock tests, and bookmarks are **never wiped** during app updates.
- **Data Validation & Recovery:** No automated corrupt-DB recovery handler or `androidTest` migration suite exists yet.

---

## 4. Performance Audit Notes

- **LazyColumn Optimization:** Primary scrolling feeds (`DashboardFoundationScreen`, `LibraryScreen`, `AssistantScreen`, `SubjectsScreen`, `ChapterDashboardScreen`, `LoksewaDashboardScreen`, `SmartSearchScreen`) pass stable `key = { ... }` lambdas for dynamic lists. Some short static chip/filter rows omit `key` — safe for small enums, easy to add if lists grow.
- **Resource / Leak Prevention:** `PdfReaderScreen.kt` properly closes both `PdfRenderer` and `ParcelFileDescriptor` inside `DisposableEffect`.
- **Release Optimization:** `isMinifyEnabled = true` and `isShrinkResources = true` are enabled for `release` builds with R8 rules in `proguard-rules.pro`.
- **Follow-up profiling needed in Android Studio:** Verify Baseline Profiles, recomposition counts via Layout Inspector, startup time (`Cold Start`), and pagination if the question bank scales beyond a few thousand questions (consider Paging 3 when moving to large remote banks).

---

## 5. Security Audit

| Control | Status | Details |
| --- | --- | --- |
| Hardcoded API Keys / Secrets | Pass | Static scan found zero API keys, private keys, or passwords in `android/` or `src/`. `local.properties` is used for `API_BASE_URL`. |
| Cleartext Traffic (HTTP) | Hardened | `android:usesCleartextTraffic="false"` explicitly set in `AndroidManifest.xml`. |
| ProGuard / R8 & Log Stripping | Configured | `isMinifyEnabled = true`, `isShrinkResources = true`; `Log.d` and `Log.v` stripped in `proguard-rules.pro`. |
| Backup & Data Extraction Rules | Hardened | `backup_rules.xml` and `data_extraction_rules.xml` exclude `sharedpref` and `file/datastore/nepalone_user_preferences.preferences_pb`. |
| Sensitive Permissions | Pass | Only `INTERNET` and `ACCESS_NETWORK_STATE`. No broad storage, location, camera, mic, or contacts permissions. PDFs use Android SAF (`OpenDocument`). |
| Encrypted Local DB | Gap (Optional) | `nepalone.db` is standard unencrypted SQLite (acceptable for public study content; consider SQLCipher if storing sensitive personal data later). |
| Release Keystore Hygiene | Manual Step | Generate upload keystore locally outside Git; never commit `.jks` / passwords. |

---

## 6. Backend Readiness Matrix (NONE Connected Yet)

| Service | Current State | Required Before Real Launch |
| --- | --- | --- |
| Authentication | **Not Connected** | Firebase Auth or OAuth/JWT backend + account deletion endpoint |
| Cloud Sync | **Not Connected** | Firestore or hosted SQL sync with conflict resolution & offline queue |
| Real AI Study Assistant | **Not Connected (Demo)** | Server-side proxy implementing `AssistantRemoteService` (never embed API keys in APK) |
| Verified Vacancy Feeds | **Not Connected (Demo)** | Verified official portal URLs in `OfficialPortalConfig` or moderated HTTPS backend feed |
| Payment Gateway | **Not Connected (Coming Soon)** | Google Play Billing (required for in-app digital unlocks on Play) and/or compliant local gateway flow per Play policies |
| Online PDF Hosting | **Not Connected** | Licensed/owned HTTPS CDN hosting with signed URLs & copyright verification |
| Push Notifications | **Not Connected** | Firebase Cloud Messaging (FCM) + Android 13+ `POST_NOTIFICATIONS` runtime prompt |
| Central Question Management | **Not Connected** | Admin CMS + versioned HTTPS sync endpoint + editorial review workflow |

---

## 7. Build & Local Verification Commands (Android Studio)

Prerequisites: **Android Studio (latest stable)**, **JDK 17**, and **Android SDK Platform 35** (and **36** after upgrading AGP for Play submission).

```bash
cd android

# 1. Generate Gradle Wrapper binaries once (gradle-wrapper.properties is already pinned to 8.10.2)
gradle wrapper --gradle-version 8.10.2
chmod +x gradlew

# 2. Clean, run JVM unit tests, and build Debug APK
./gradlew clean testDebugUnitTest assembleDebug

# 3. Build unsigned Release AAB (configure signingConfig first for signed Play upload)
./gradlew bundleRelease
```

*(Optionally create `android/local.properties` with `sdk.dir=...` and `API_BASE_URL=https://your-verified-domain/` — never commit `local.properties`.)*

---

## 8. Google Play Store Release Guide (Step-by-Step)

1. **Upgrade Target API Level (Mandatory):**  
   Google Play requires **new apps and app updates to target Android 16 (API level 36) or higher**. Before uploading your `.aab`:
   - Update AGP in `android/gradle/libs.versions.toml` to a release supporting API 36 (e.g., AGP `8.9+` / latest stable recommended by Android Studio).
   - Update `compileSdk = 36` and `targetSdk = 36` in `android/app/build.gradle.kts`.
   - Re-test edge-to-edge layouts, system bars, predictive back, and notifications on an Android 16 emulator/device.
2. **Confirm App Identity & Versioning:**
   - Verify unique `applicationId` (`com.nepalone.app` or your owned domain reverse-DNS).
   - Set `versionCode` (integer, incremented on every Play upload) and `versionName` (e.g., `1.0.0` once Demo items are replaced or clearly disclosed).
3. **Bundle Brand Assets:**
   - Add `Plus Jakarta Sans` and `Noto Sans Devanagari` `.ttf` files into `android/app/src/main/res/font/`.
   - Replace/verify vector adaptive icons (`ic_launcher_foreground.xml` / `ic_launcher_background.xml`) and generate Play Store 512×512 PNG icon & 1024×500 feature graphic.
   - Verify Splash screen on Android 12+ (`androidx.core:core-splashscreen`).
4. **Generate Upload Key & Signed AAB:**
   - In Android Studio: **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)**.
   - Store the `.jks` upload keystore and passwords securely (password manager + offline backup); **never commit to Git**.
   - Enroll in **Play App Signing** (default in Play Console) so Google manages the production signing key and your local key acts as the revocable upload key.
5. **Create App in Google Play Console:**
   - Complete developer identity verification.
   - Create app listing (Name: `NepalOne`, Default language: English or Nepali + add localized listing).
6. **Store Listing & Screenshots:**
   - Short description (≤80 chars) & full description (clearly state non-affiliation with government bodies and clearly disclose Demo content if still present).
   - Capture real phone screenshots (2–8), plus 7-inch and 10-inch tablet screenshots if supporting tablets.
7. **Policy Declarations & Legal URLs:**
   - Host lawyer-reviewed Privacy Policy at a public HTTPS URL (draft in `/android/docs/PRIVACY_POLICY_DRAFT.md`).
   - Complete **App Content**: Privacy Policy URL, Ads (`No`), App Access (no login required in Demo build), Target Audience, Content Rating (IARC questionnaire), Government Apps disclaimer (state clearly NepalOne is **not** a government app).
   - Complete **Data Safety Form** matching **exact** runtime behavior (update whenever backend/analytics/auth SDKs are added).
8. **Closed Testing (Mandatory for New Personal Accounts):**
   - For **personal developer accounts created on or after November 13, 2023**, Google Play requires running a **Closed Test** with **at least 12 distinct human testers** continuously opted in for **14 consecutive days** on real Android devices (starting after Google approves the closed test release and 12 testers are active) before applying for **Production** access.
9. **Internal Testing → Closed Testing → Production:**
   - Upload signed `.aab` to **Internal testing** first to verify install, crash-free launch, Dark/Light modes, and EN/NE text.
   - Promote to **Closed testing** (fulfill 12 testers × 14 days if required), fix reported issues, and answer Play Console production questionnaire accurately.
   - Submit **Production** rollout (use staged rollout, e.g., 10% → 25% → 50% → 100%).

---

## 9. Known Limitations & Pre-Release Checklist

- [ ] Upgrade AGP & `compileSdk`/`targetSdk` from `35` → **`36`** (Android 16) and test edge-to-edge behavior.
- [ ] Run `./gradlew clean testDebugUnitTest assembleDebug bundleRelease` in Android Studio and fix any compiler/lint warnings.
- [ ] Bundle `Plus Jakarta Sans` and `Noto Sans Devanagari` `.ttf` fonts in `res/font/`.
- [ ] Replace `.fallbackToDestructiveMigration()` in `DatabaseModule.kt` with real Room `Migration` objects + add `MigrationTestHelper` tests in `androidTest/`.
- [ ] Add `ForeignKey(onDelete = CASCADE)` for `DocumentBookmarkEntity.documentId` → `LibraryDocumentEntity.id` via a versioned migration.
- [ ] Commit KSP-generated `android/app/schemas/*.json` files after first Gradle build.
- [ ] Have qualified legal counsel review and finalize `PRIVACY_POLICY_DRAFT.md` and `TERMS_AND_CONDITIONS_DRAFT.md`.
- [ ] Generate upload keystore safely outside Git and create Play Console store graphics & real screenshots.
- [ ] Connect verified backend services before removing any `Demo`, `Demo AI Assistant`, `Coming Soon`, or `Demo – Not a Real Vacancy` labels.
- [ ] Complete Play Console closed testing requirement (12 testers / 14 consecutive days for eligible personal accounts).
