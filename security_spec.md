# Security Specification — TuringLab Student Portal

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. Private email PII is isolated in `/users/{userId}/private/info`, readable strictly via single-document `get` by the owner (`list` denied).
3. All subcollection writes (`quizAttempts`, `assignmentSubmissions`, `mockBookings`, `qaMessages`) require the parent `/users/{userId}` document to exist (Master Gate).
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal server `request.time`.
5. No client may inject shadow/extra fields (`hasOnly` enforced on create and `affectedKeys().hasOnly(...)` enforced on every update action).
6. All string lengths, array sizes, and integer bounds match `firebase-blueprint.json` verbatim.
7. Once an assignment submission reaches `status: 'graded'`, client updates are blocked (terminal state lock).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Cross-user read**: User B attempts `get /users/userA`. Expected: `PERMISSION_DENIED`.
2. **PII scrape**: User B attempts `list /users/userA/private`. Expected: `PERMISSION_DENIED`.
3. **Unverified write**: User with `email_verified: false` attempts `set /users/userA`. Expected: `PERMISSION_DENIED`.
4. **Shadow field on create**: User A creates `/users/userA` with extra field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
5. **Owner spoofing**: User A creates `/users/userA/quizAttempts/prep-t2` with `ownerId: "userB"`. Expected: `PERMISSION_DENIED`.
6. **ID poisoning**: User A creates `/users/userA/qaMessages/<1500 chars>`. Expected: `PERMISSION_DENIED`.
7. **Forged timestamp**: User A creates `/users/userA/qaMessages/m1` with client-supplied `createdAt: "2020-01-01"`. Expected: `PERMISSION_DENIED`.
8. **Invalid enum**: User A updates `/users/userA` with `theme: "rainbow"`. Expected: `PERMISSION_DENIED`.
9. **Array overflow**: User A updates `/users/userA` with `completedTaskIds` containing 51 items. Expected: `PERMISSION_DENIED`.
10. **Immutable field tampering**: User A updates `/users/userA` changing `createdAt` or `ownerId`. Expected: `PERMISSION_DENIED`.
11. **Terminal state overwrite**: User A updates an assignment submission whose existing `status` is `'graded'`. Expected: `PERMISSION_DENIED`.
12. **Orphan subcollection write**: User A writes `/users/userA/quizAttempts/prep-t2` before `/users/userA` exists. Expected: `PERMISSION_DENIED`.
