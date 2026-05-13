# KhojAI Requirements

This document is the implementation contract for v1 of KhojAI. Where this file conflicts with the older PDFs, this file wins for implementation work.

## Product Goal

Build a campus lost-and-found platform that lets authenticated users report lost and found items, uses image-based similarity matching to suggest likely pairs, and routes ownership validation through an admin-controlled claim process before physical handover.

## Locked Baseline

- frontend: React + Vite
- UI: Tailwind CSS
- backend: Node.js + Express
- database: MongoDB
- auth: JWT access token + refresh token flow
- AI: internal Python matching service
- notifications: in-app only for v1
- media storage: local filesystem for v1 under `storage/items/`

## Users and Permissions

| Role | Capabilities |
| --- | --- |
| `user` | register, log in, create lost reports, create found reports, browse items, view matches, submit claims, view own claims, view notifications |
| `admin` | all user capabilities plus dashboard access, claim review, handover confirmation, status management, match recompute, operational oversight |

## Functional Requirements

### FR-1 Account Registration

- The system must support self-registration for campus users.
- Required fields: `fullName`, `rollNumber`, `branch`, `year`, `email`, `phoneNumber`, `password`.
- `rollNumber` and `email` must be unique.
- Password must be at least 8 characters and contain at least one letter and one digit.
- New accounts default to role `user`.

### FR-2 Authentication and Session

- The system must support login by `rollNumber` and `password`.
- The API must issue:
  - an access token with a 15 minute expiry
  - a refresh token with a 7 day expiry
- The frontend must use the access token for authenticated API calls.
- Logout must invalidate the active refresh session.
- The API must expose a `me` endpoint that returns the current user profile and role.

### FR-3 Lost Item Reporting

- Authenticated users must be able to create a lost item report.
- Required fields: `name`, `category`, `description`, `reportedDate`, `reportedLocation`.
- Optional fields: `brand`, `color`, `image`.
- Lost item images are optional in v1.
- If a lost item has no image, it must still be searchable but AI matching must be skipped until an image is added.

### FR-4 Found Item Reporting

- Authenticated users must be able to create a found item report.
- Required fields: `name`, `category`, `description`, `reportedDate`, `reportedLocation`, `depositLocation`, `image`.
- Found items require an image in v1.
- Found items are considered physically managed through a department office or lost-and-found cell.

### FR-5 Item Browsing and Search

- Users must be able to browse both lost and found items.
- The public item registry must show only active reports with status `open` or `under_review`; `claimed` items are excluded from the shared search page.
- Filters must support:
  - free-text query
  - `type`
  - `category`
  - `status`
  - `reportedLocation`
  - `reportedDate` range
  - `mine=true`
- Pagination defaults:
  - default page size: `20`
  - maximum page size: `100`

### FR-6 AI Match Suggestions

- AI matching must run when an item with an image is created or its image is replaced.
- Matching compares the new item against opposite-type items only:
  - lost -> found
  - found -> lost
- Only items with statuses `open` or `under_review` are eligible candidates.
- The system must store up to 5 suggested matches with score `>= 0.72`.
- Match suggestions must be visible on the item detail page and the admin review flow.

### FR-7 Notifications

- The system must create in-app notifications for:
  - match suggestions
  - claim submission events relevant to admins
  - claim approval
  - claim rejection
  - handover completion
- Email and SMS are out of scope for v1.

### FR-8 Claim Submission

- Users may submit a claim only for `found` items with status `open` or `under_review`.
- Required claim fields:
  - `identifyingDescription`
  - `lossContext`
- Optional claim fields:
  - `identifyingMarks`
  - `proofImage`
- Multiple users may submit claims for the same item.
- Multiple active claims may exist until admin resolution.

### FR-9 Admin Claim Review

- Admins must be able to list pending claims.
- Admin review must show:
  - claimant details
  - original item report
  - claim proof
  - match suggestions
- Admin decisions:
  - `approve`
  - `reject`
- Approval does not immediately mark the item `claimed`; it marks the claim approved and keeps the item `under_review` until handover is confirmed.

### FR-10 Handover Completion

- Admins must confirm physical pickup before final closure.
- On handover confirmation:
  - item status becomes `claimed`
  - `handedOverAt` is set
  - all remaining pending claims for the item are auto-rejected

### FR-11 Dashboard and Audit Trail

- Admin dashboard must display:
  - total items
  - lost item count
  - found item count
  - pending claim count
  - successful returns
- Item and claim records must store status history entries.

### FR-12 Edit Rules

- Users may edit their own item only while:
  - the item is not `claimed`
  - there is no approved claim for that item
- Admins may edit any item metadata except ownership history.
- Admins may permanently delete item reports from the searchable item registry; deletion must also remove linked claims, matches, and item-linked notifications.

## Canonical Statuses

### Item Status

- `open`
- `under_review`
- `claimed`

### Claim Status

- `pending`
- `approved`
- `rejected`

### Match Status

- `suggested`
- `dismissed`
- `converted_to_claim`
- `resolved`

## Non-Functional Requirements

### Security

- Passwords must be stored with bcrypt hashing.
- JWT secrets must never be committed to source control.
- Uploads must allow only `jpg`, `jpeg`, `png`, or `webp`.
- Maximum upload size is `5 MB` per image.
- Only admins may approve claims or confirm handover.

### Performance

- Standard list endpoints should return within 500 ms for normal campus-scale datasets.
- Single-image embedding generation should complete within 2 seconds on the target deployment machine.
- Match retrieval after embedding generation should return top results within 2 seconds for datasets up to 10,000 image-backed items.

### Reliability

- API validation failures must return structured error responses.
- AI failures must not block item creation; they must mark matching as failed and allow manual workflows to continue.

### Maintainability

- The system must keep API, web app, and AI service responsibilities separated.
- MongoDB remains the source of truth for app state.

## V1 Out of Scope

- multi-campus tenancy
- mobile applications
- SMS or email delivery
- blockchain ownership validation
- campus ID hardware integration
- model retraining pipeline
- third-party social login

## Acceptance Scenarios

1. A user registers, logs in, submits a lost item with an image, and receives at least one suggested match when a relevant found item exists.
2. A user submits a found item with image and deposit location; the item appears in search and is eligible for claims.
3. A user submits a claim on a found item; the admin can approve or reject it from the dashboard.
4. When a claim is approved, the item remains `under_review` until handover is confirmed.
5. When handover is confirmed, the item becomes `claimed` and remaining pending claims are rejected automatically.
6. When AI matching fails, the item record still exists and remains searchable.
