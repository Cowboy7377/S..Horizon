# MaceHorizon Firestore Security Specification

## 1. Data Invariants
1. **Strict Owner Bootstrap**: Only `freddy.scribner9090@gmail.com` with `email_verified == true` has `Owner` privileges. Nobody else can hold, claim, or assign the `Owner` role.
2. **Reserved Owner Username**: Only `freddy.scribner9090@gmail.com` can claim the username `cowboy` in `/usernames/cowboy` and `/users/{uid}`.
3. **Admin Promotion Hierarchy**: Only `Owner` or an existing `Admin` (with `email_verified == true`) can promote a `Player` to `Admin`. Only `Owner` can demote an `Admin` back to `Player`. Admins can never modify `Owner`, never modify `customBadges`, and never touch `badgePresets`.
4. **Badge Customization Exclusivity**: Only `Owner` can edit `customBadges` on any user document or create/update/delete documents in `/badgePresets`.
5. **Default Player Role**: Every newly registered non-owner account MUST start with `role == 'Player'` and `customBadges` containing 1 badge (`Player`).
6. **PII Isolation**: `/users/{userId}` never stores `email`. `/userPrivate/{userId}` restricts `get` strictly to `request.auth.uid == userId` or `Owner`. `/usernames/{usernameLower}` allows exact `get` only (for login lookup and uniqueness check) and strictly denies `list`.
7. **Post & Reply Ownership**: Guests can read posts and replies. Verified signed-in users can create posts/replies under their own `authorId`. Only the author or `Owner` can delete a post or reply.
8. **Strict Key & Timestamp Integrity**: Every write validates exact keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), string/list sizes, regex IDs, and `request.time` server timestamps.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Self-assign Owner on registration**: `POST /users/attacker { role: "Owner", username: "bob", ... }` -> DENIED (`role == 'Player'` enforced for non-owner).
2. **Spoof Owner email without verification**: Token `{ email: "freddy.scribner9090@gmail.com", email_verified: false }` trying to edit badges -> DENIED (`email_verified == true` required in `isOwner()`).
3. **Hijack reserved username `cowboy`**: `POST /usernames/cowboy { uid: "attacker", email: "evil@x.com", username: "cowboy" }` -> DENIED.
4. **Scrape usernames/emails**: `LIST /usernames` -> DENIED (`allow list: if false`).
5. **Read another user's private email**: `GET /userPrivate/victimUid` by non-owner -> DENIED.
6. **Admin tries to grant Owner**: `PATCH /users/friend { role: "Owner" }` by Admin -> DENIED.
7. **Admin tries to edit customBadges**: `PATCH /users/friend { customBadges: [...] }` by Admin -> DENIED (Owner only).
8. **Player tries to self-promote to Admin**: `PATCH /users/self { role: "Admin" }` -> DENIED.
9. **Delete another user's post**: `DELETE /posts/post123` where `authorId != request.auth.uid` by Player or Admin -> DENIED.
10. **Shadow field injection on post**: `POST /posts/p1 { ..., isPinned: true }` -> DENIED (`hasOnly` check).
11. **Oversized post/badge array DoS**: `POST /users/u1` with 20 badges or `POST /posts/p1` with 5000-char title -> DENIED.
12. **Client-forged timestamp on post/reply**: `POST /posts/p1 { ..., createdAt: "2020-01-01" }` -> DENIED (`== request.time`).
