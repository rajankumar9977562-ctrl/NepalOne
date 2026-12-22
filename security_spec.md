# NepalOne Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: User profiles (`/users/{userId}`) contain email/phone PII and are strictly readable and writable only by the owning UID or a verified admin.
2. **No Role Self-Assignment**: Users creating `/users/{userId}` can only set `role: "user"`. Admin status is checked exclusively via `/admins/{uid}` or the runtime admin email `rajankumar9977562@gmail.com` with `email_verified == true`.
3. **Private Progress & Planner**: `/users/{userId}/progress/{docId}` and `/users/{userId}/studyPlan/{taskId}` require `isOwner(userId)` and verify `ownerId == request.auth.uid` on writes.
4. **PDF Batch Caps**: Upload batch logs require `isAdmin()`, `type == 'upload'`, and `1 <= fileCount <= 5`. Download batch logs require signed-in caller, `type == 'download'`, `userId == request.auth.uid`, and `1 <= fileCount <= 2`.
5. **Admin-Managed Catalog**: Only verified admins may create/update/delete `/pdfDocuments`, `/vacancies`, and `/adminAnnouncements`. Public read is allowed for non-PII catalog notices.
6. **Strict Timestamps**: All `createdAt`/`updatedAt` fields must match `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read of `/users/victim_uid` -> DENIED
2. Non-owner user reading `/users/victim_uid` -> DENIED
3. User creating `/users/self` with `role: "admin"` -> DENIED
4. User updating `/users/self` adding shadow field `isVerified: true` -> DENIED
5. Spoofed email claim `rajankumar9977562@gmail.com` with `email_verified: false` creating a vacancy -> DENIED
6. Non-admin creating `/pdfDocuments/fake1` -> DENIED
7. Non-admin deleting `/vacancies/vac1` -> DENIED
8. Admin uploading batch log with `fileCount: 6` (exceeds 5 PDF limit) -> DENIED
9. User logging download batch with `fileCount: 3` (exceeds 2 PDF limit) -> DENIED
10. User creating study plan task with `ownerId: "someone_else"` -> DENIED
11. Resource poisoning with 200-char document ID or invalid chars (`../admin`) -> DENIED
12. Client writing directly to `/admins/self` -> DENIED
