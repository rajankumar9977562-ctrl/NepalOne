# NepalOne — Privacy Policy (DRAFT)

> **Important Legal Notice:** This document is a **draft template only**. It has **not** been reviewed by qualified legal counsel and does **not** establish legal compliance (including under Nepal's Privacy Act, 2075, Google Play policies, GDPR, or other applicable laws). Have a qualified attorney review, customize, and approve this document before hosting it publicly or linking it in Google Play Console.

**Last Updated:** December 21, 2026 (Draft — `0.1.0-rc1`)  
**App Name:** NepalOne (*One Platform. Endless Possibilities.*)  
**Application ID:** `com.nepalone.app`  
**Contact Email:** `[INSERT VERIFIED SUPPORT EMAIL BEFORE PUBLISHING]`  
**Publisher / Developer Name:** `[INSERT LEGAL NAME OR REGISTERED ENTITY BEFORE PUBLISHING]`

---

## 1. Overview

NepalOne is a bilingual (English and Nepali) educational preparation application designed for students and candidates preparing for Loksewa, Banking, Education, and Security Forces examinations in Nepal.

In its current `0.1.0-rc1` release candidate build, NepalOne operates **locally on your device**. Cloud authentication, cloud sync, real payment processing, live AI backends, push notifications, and verified live vacancy APIs are **not connected**.

## 2. Data Stored Locally on Your Device

Depending on the features you use, the app stores the following data strictly on your device using Android Room Database (`nepalone.db`) and Jetpack DataStore (`nepalone_user_preferences`):

- **Optional Profile Details:** Name and email address only if you voluntarily type them into Profile/Settings. The app does not require sign-in and does not invent profile information.
- **Preferences:** Selected language (English/Nepali), theme (System/Light/Dark), daily study goal, notification/reminder toggles, privacy toggle, and the `Preview Pro (Demo)` switch.
- **Learning & Exam Records:** Lesson/chapter completion, mock test sessions, answers, scores, bookmarks, revision history, and saved study sessions.
- **Library & Search Records:** User-selected local PDF references via Android's Storage Access Framework (persisted `content://` URIs, never raw broad storage access), reading progress, document page bookmarks, and local search history (which you can clear inside the app).
- **Demo Assistant Chat History:** Local conversation history with predefined educational Demo responses. No messages are sent to an external AI server in the current build.

## 3. Data We Collect or Transmit Externally

In the current offline/Demo build (`0.1.0-rc1`):

- **Personal data transmitted to our servers:** None.
- **Analytics or crash telemetry SDKs:** None integrated in the current build.
- **Advertising SDKs:** None integrated.
- **Payment data:** None collected. Pro membership switching uses a local `Preview Pro (Demo)` toggle labeled `Demo Membership – No Real Payment`.

> **Update Requirement Before Connecting Backend Services:** If you later enable Firebase Auth, Firestore/Cloud SQL sync, Crashlytics, Analytics, a live AI API, push notifications (FCM), or a payment gateway (e.g., eSewa, Khalti, or Google Play Billing), you **must** update this Privacy Policy and your Google Play Data Safety Form **before** releasing that update.

## 4. Device Permissions

The Android manifest currently requests only:

- `android.permission.INTERNET` and `android.permission.ACCESS_NETWORK_STATE` (reserved for future verified API integrations and image loading via Coil).

The app does **not** request camera, microphone, location, contacts, SMS, phone, or broad external storage permissions (`READ_EXTERNAL_STORAGE` / `MANAGE_EXTERNAL_STORAGE`). PDF documents are opened solely through Android's system file picker (`OpenDocument` / Storage Access Framework).

## 5. Backups & Data Security

- Android manifest explicitly sets `android:usesCleartextTraffic="false"` to block unencrypted HTTP traffic.
- `backup_rules.xml` and `data_extraction_rules.xml` exclude `sharedpref` and `datastore/nepalone_user_preferences.preferences_pb` from automatic cloud backups and device transfers.
- Note: The local Room database (`nepalone.db`) is not currently encrypted with SQLCipher. Do not store sensitive government IDs, passwords, or payment credentials inside app notes or subjective draft fields.

## 6. Children's Privacy

`[DEFINE MINIMUM TARGET AGE AND PARENTAL CONSENT FLOW WITH LEGAL COUNSEL]` before launching publicly in Google Play Console, and align your Target Audience declaration accurately.

## 7. Data Deletion & User Control

Because data in `0.1.0-rc1` is stored locally on your device:

- You can clear search history, chat history, and saved PDF references from within the app.
- Clearing app storage in Android Settings or uninstalling NepalOne permanently deletes all locally stored records.
- If cloud accounts are added in a future release, NepalOne will provide an in-app and web-based account/data deletion mechanism as required by Google Play policy.

## 8. Changes to This Policy

Updates to this draft will be reflected here with a revised "Last Updated" date before public release.

## 9. Contact

For privacy questions once published, contact: `[INSERT VERIFIED SUPPORT EMAIL & PHYSICAL/POSTAL ADDRESS IF REQUIRED]`.
