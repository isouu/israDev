# Firestore Security Specification

## Data Invariants
1. Public visitors can read (`get` / `list`) `/projects/{projectId}` only when `published == true`.
2. Project writes and access to admin records are denied until a replacement authentication and authorization system is implemented.
3. Path variable `projectId` must match `^[a-zA-Z0-9_-]+$` and `size() <= 128`.

## Authorization Checks
1. Unauthenticated `create`, `update`, or `delete` on `/projects/p1` -> `PERMISSION_DENIED`
2. `get` of an unpublished `/projects/p1` -> `PERMISSION_DENIED`
3. `list` query on `/projects` without `published == true` -> `PERMISSION_DENIED`
4. Any read or write on `/admins/{userId}` -> `PERMISSION_DENIED`
