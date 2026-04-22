# Security Specification - AudioBank

## Data Invariants
1. A concert record MUST belong to the authenticated user who created it (`userId == request.auth.uid`).
2. Concert dates MUST be valid timestamps.
3. User profiles can only be modified by the owner.
4. Document IDs MUST be hardened against poisoning attacks.

## The "Dirty Dozen" Payloads (Denial Expected)
1. **Identity Spoofing**: Attempt to create a concert with `userId` of another user.
2. **Identity Spoofing (Update)**: Attempt to change `userId` of an existing concert.
3. **Privilege Escalation**: Attempt to read all concerts without a `userId` filter.
4. **State Shortcutting**: Attempt to set `createdAt` to a past date (must be `request.time`).
5. **Resource Poisoning**: Attempt to use a 2MB string for the `title`.
6. **ID Poisoning**: Attempt to create a document with a 10KB junk string as the ID.
7. **Malicious Image URL**: Attempt to inject a script into `imageUrl`.
8. **Unauthorized Deletion**: User A attempting to delete User B's concert.
9. **Unauthorized Profile Update**: User A attempting to update User B's profile.
10. **Ghost Fields**: Attempt to add `isAdmin: true` to a concert record.
11. **Type Mismatch**: Sending a boolean for the `date` field.
12. **Anonymous Write**: Attempting to write without being authenticated.

## Rules Draft
(See `firestore.rules`)
