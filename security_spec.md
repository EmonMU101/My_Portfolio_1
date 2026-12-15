# Portfolio Admin CMS Security Specification (Phase 0 TDD)

## Data Invariants
1. **Admin-Only Mutations**: Only the verified bootstrapped owner (`rahadahmedemon11@gmail.com` with `email_verified == true`) or a UID listed in `/admins/{uid}` with `email_verified == true` can create, update, or delete any document in any collection.
2. **Draft/Hidden Isolation**: Public (unauthenticated or non-admin) visitors may only `get` or `list` portfolio documents where `resource.data.isActive == true`. Hidden items (`isActive == false`) are strictly inaccessible to non-admins.
3. **Strict Schema Enforcement**: Every write is validated by an entity-specific `isValid*` helper enforcing required keys (`hasAll`), no shadow/ghost keys (`hasOnly`), strict types, string `.size()` ceilings, bounded arrays, and numeric bounds.
4. **Immutable Creation Timestamps & Server Time**: `createdAt` must equal `request.time` on create and remain immutable (`incoming().createdAt == existing().createdAt`) on update; `updatedAt` must equal `request.time` on create and update.
5. **Path Variable Hardening**: Single-document operations validate document IDs with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Singleton documents only allow `docId == 'main'`.
6. **RBAC Isolation**: `/admins/{uid}` is strictly readable and writable by verified admins only; non-admins cannot read admin emails or self-elevate.

## The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous client creates `/projects/hack-1` with valid payload -> DENIED.
2. **Non-Admin Authenticated Create**: Signed-in user `attacker@example.com` creates `/experiences/fake-1` -> DENIED.
3. **Unverified Admin Email Spoof**: Token with `email: 'rahadahmedemon11@gmail.com'` and `email_verified: false` attempts write -> DENIED.
4. **Self-Elevation to Admin**: Non-admin user writes `/admins/{theirUid}` with `{ email, role: 'admin', createdAt }` -> DENIED.
5. **Public Read of Hidden Draft**: Unauthenticated client requests `get` or `list` on `/projects/secret-draft` where `isActive: false` -> DENIED.
6. **Public Blanket List**: Unauthenticated client queries `/projects` without `where('isActive', '==', true)` -> DENIED.
7. **Shadow / Ghost Field Injection**: Admin creates `/projects/p1` with extra key `isSuperSecret: true` -> DENIED (`hasOnly`).
8. **Invalid Document ID Poisoning**: Admin creates `/projects/../../../etc/passwd` or 200-char ID -> DENIED (`isValidId`).
9. **String Overflow (Denial of Wallet)**: Admin submits a 2,000-char `title` in `/projects/p1` -> DENIED (`.size() <= 140`).
10. **Array Overflow**: Admin submits 25 tags in `/projects/p1` (`tags.size() > 12`) -> DENIED.
11. **Immutable `createdAt` Tampering**: Admin updates `/projects/p1` modifying `createdAt` -> DENIED.
12. **Client-Forged Timestamp**: Admin writes `updatedAt` with a past client timestamp instead of `request.time` -> DENIED.
13. **Invalid Social Link Placement / Protocol**: Admin creates `/social_links/s1` with `placement: "invalid"` or overlong `url` (> 500 chars) -> DENIED.
14. **Orphaned Organization (Missing Location)**: Admin creates `/organizations/org-x` with a `locationId` that does not exist in `/experience_locations/{locationId}` -> DENIED (`existsAfter`).
15. **Orphaned Activity (Missing Organization)**: Admin creates `/org_activities/act-x` with an `organizationId` that does not exist in `/organizations/{orgId}` -> DENIED (`existsAfter`).
16. **Invalid Activity Item Type / Image Overflow**: Admin creates `/org_activities/act-y` with invalid `itemType: "Random"` or > 8 images or invalid `slug` characters in `/organizations/org-y` -> DENIED.
