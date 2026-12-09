# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Single Verified Owner Write Authority**: Only an authenticated Google user whose token satisfies `request.auth.token.email == 'mohitp846@gmail.com'` AND `request.auth.token.email_verified == true` may `create`, `update`, `delete`, or `list` `/cms_sections/{sectionId}`, or read/write `/cms_audit/{auditId}`.
2. **Closed Section Allowlist**: `/cms_sections/{sectionId}` only permits the six fixed document IDs: `appearance`, `site`, `about`, `experience`, `projects`, `testimonials`. Arbitrary document IDs (including oversized junk IDs or special characters) are unconditionally denied.
3. **Zero Unauthenticated Scraping (`list` protection)**: Public visitors can only fetch known single documents (`get`), never `list` collections or read `/cms_audit`.
4. **Immutable Ownership & Temporal Integrity**:
   - Every CMS write enforces `updatedByUid == request.auth.uid` and `updatedAt == request.time`.
   - `createdAt` is fixed to `request.time` at creation and immutable (`incoming().createdAt == existing().createdAt`) on all subsequent updates.
   - Audit logs (`/cms_audit/{auditId}`) are append-only (`allow update: if false;` or owner delete only) with `actorUid == request.auth.uid` and `createdAt == request.time`.
5. **Bounded Types & Anti-Ghost-Fields**: Every section document validates exact key allowlists (`hasAll` + `hasOnly`), bounded list sizes, and bounded string lengths (`<= MAX`) on both `create` and `update`.

---

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated CMS Write**: Anonymous caller attempts `setDoc('/cms_sections/site', ...)` -> `PERMISSION_DENIED`.
2. **Non-Owner Google Account Write**: Authenticated verified Google user `attacker@gmail.com` attempts `updateDoc('/cms_sections/experience', ...)` -> `PERMISSION_DENIED`.
3. **Email Spoofing (`email_verified: false`)**: Caller presents token `{ email: 'mohitp846@gmail.com', email_verified: false }` attempting `setDoc('/cms_sections/appearance', ...)` -> `PERMISSION_DENIED`.
4. **Public Collection Scraping (`list` query)**: Unauthenticated visitor runs `getDocs(collection(db, 'cms_sections'))` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Owner sends a valid `/cms_sections/appearance` payload plus unexpected field `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. **ID Poisoning / Unknown Section ID**: Owner attempts to write `/cms_sections/arbitrary_doc` or a 500-char doc ID -> `PERMISSION_DENIED`.
7. **Timestamp Forgery (`createdAt` / `updatedAt` spoofing)**: Owner sends client timestamp `new Date('2020-01-01')` instead of `request.time` (`serverTimestamp()`) -> `PERMISSION_DENIED`.
8. **CreatedAt Mutation on Update**: Owner attempts to alter `createdAt` during an `updateDoc('/cms_sections/projects', ...)` -> `PERMISSION_DENIED`.
9. **Denial-of-Wallet Oversized Logo Payload**: Owner attempts to write a 100KB SVG/base64 string into `logoLight` (`> 32000` chars) -> `PERMISSION_DENIED`.
10. **Unbounded Array Bomb on Experience/Projects**: Owner sends 100 roles in `/cms_sections/experience` (`roles.size() > 30`) or 120 items in `/cms_sections/projects` (`items.size() > 60`) -> `PERMISSION_DENIED`.
11. **Identity Spoofing in Audit Log**: Authenticated attacker or mismatched `actorUid != request.auth.uid` attempts to forge `/cms_audit/log1` -> `PERMISSION_DENIED`.
12. **PII / Audit Log Leak**: Unauthenticated user or non-owner Google account runs `getDoc('/cms_audit/log1')` -> `PERMISSION_DENIED`.
