# Firestore Security Specification — Smart Power Living

## 1. Data Invariants
1. **PII Isolation**: `/inquiries/{inquiryId}` contains customer PII (`email`, `phone`, `firstName`, `lastName`, `company`, `message`). Public visitors may ONLY `create` strictly validated documents and can NEVER `get`, `list`, `update`, or `delete` any document.
2. **Verified Admin Gate**: Only a verified administrator (`request.auth.token.email == 'ramelofreelance@gmail.com' && request.auth.token.email_verified == true` OR an existing document in `/admins/$(request.auth.uid)` with `email_verified == true`) may read, list, update status/sync fields, or delete inquiries.
3. **Strict Create Integrity**: Every newly created inquiry must have `status == 'new'`, `syncedToSheet == false`, `sheetRowRange == ''`, optional `syncedToGhl == false` and `ghlContactId == ''`, exact allowed key set (`hasAll` + `hasOnly`), `createdAt == request.time`, `updatedAt == request.time`, bounded string lengths matching `firebase-blueprint.json`, valid `referenceId` (`^SPL-[0-9]{6}$`), valid email pattern, and valid `productInterest` enum.
4. **Immutable Core Fields**: Once created, `referenceId`, `firstName`, `lastName`, `email`, `phone`, `company`, `productInterest`, `message`, and `createdAt` can NEVER be altered on update.
5. **Action-Based Updates & Terminal State Locking**: Admins may update only `['status', 'updatedAt']`, `['syncedToSheet', 'sheetRowRange', 'updatedAt']`, or `['syncedToGhl', 'ghlContactId', 'updatedAt']`, always stamping `updatedAt == request.time`. Non-admin updates are unconditionally denied; terminal state `'closed'` requires explicit admin authorization to modify.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Create**: Valid inquiry payload + `{ "isAdmin": true }` -> Rejected by `hasOnly`.
2. **Status Pre-Escalation on Create**: Valid inquiry payload with `"status": "closed"` -> Rejected by `status == 'new'`.
3. **Spoofed CreatedAt Timestamp**: Client timestamp (`new Date('2020-01-01')`) instead of `serverTimestamp()` -> Rejected by `createdAt == request.time`.
4. **ID Poisoning**: Document ID with 200 characters or invalid symbols (`../admin`) -> Rejected by `isValidId(inquiryId)`.
5. **Denial-of-Wallet Oversized Message**: `message` string of 10,000 chars -> Rejected by `size() <= 1000`.
6. **Invalid Product Enum**: `productInterest: "Free Generator"` -> Rejected by enum allowlist.
7. **Malformed Email Injection**: `email: "not-an-email"` -> Rejected by email regex guard.
8. **Unauthenticated PII Read**: Anonymous visitor calling `getDoc('/inquiries/SPL-123456')` -> Rejected by `isAdmin()`.
9. **Signed-In Non-Admin PII Scrape**: Authenticated non-admin user calling `getDocs('/inquiries')` -> Rejected by `isAdmin()`.
10. **Email Spoofing Without Verification**: Token with `email == 'ramelofreelance@gmail.com'` and `email_verified == false` -> Rejected by `email_verified == true`.
11. **Immutable Field Tampering on Update**: Admin attempting to overwrite `email` or `createdAt` -> Rejected by `affectedKeys().hasOnly(...)` + immutability check.
12. **Self-Assigned Admin Escalation**: Regular user creating `/admins/{uid}` -> Rejected by admin-only write rule on `/admins`.
