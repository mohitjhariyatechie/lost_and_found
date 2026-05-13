# KhojAI Workflow

This file defines the business workflow and status transitions that the implementation must follow.

## Canonical Status Sets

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

## Workflow 1: Registration and Login

1. User opens the app and registers with institution details.
2. API validates uniqueness of `rollNumber` and `email`.
3. User logs in with `rollNumber` and `password`.
4. API returns access token and refresh session.
5. Web app loads the current user profile and role.

## Workflow 2: Lost Item Submission

1. User fills the lost item form.
2. Required fields are validated.
3. If the user includes an image:
   - item is created with `matchingStatus=pending`
   - embedding and similarity search are triggered
4. If the user does not include an image:
   - item is created successfully
   - `matchingStatus=skipped`
5. New lost items start in status `open`.

## Workflow 3: Found Item Submission

1. User fills the found item form.
2. Image and `depositLocation` are required.
3. Item is created with status `open`.
4. Physical item must be deposited at the specified office or cell.
5. Matching runs immediately after creation.

## Workflow 4: Match Generation

1. API requests embedding generation for the source image.
2. API collects candidate items of opposite type with:
   - image present
   - status `open` or `under_review`
3. AI service scores the source item against candidates.
4. API stores up to 5 matches with score `>= 0.72`.
5. Notifications are created for affected users and admins when relevant.

## Workflow 5: Claim Submission

1. User opens a found item detail page.
2. User submits claim proof.
3. API creates a claim with status `pending`.
4. Item status becomes `under_review`.
5. Match records tied to this item may be marked `converted_to_claim`.

## Workflow 6: Admin Review

1. Admin opens the pending claims queue.
2. Admin reviews:
   - claimant profile
   - claim proof
   - item data
   - suggested matches
3. Admin chooses:
   - approve
   - reject

### On Approve

- claim status becomes `approved`
- item stays `under_review`
- a pickup notification is created

### On Reject

- claim status becomes `rejected`
- if no pending claims remain, item returns to `open`
- if at least one pending claim remains, item stays `under_review`

## Workflow 7: Physical Handover

1. Approved claimant arrives at the department office.
2. Admin verifies identity and item details in person.
3. Admin confirms handover in the system.
4. Item status becomes `claimed`.
5. `handedOverAt` is recorded.
6. All other pending claims for the same item are auto-rejected.
7. Match records for the resolved item become `resolved`.

## Workflow 8: Notification Read Flow

1. User opens the notification center.
2. Notifications are listed newest first.
3. User may mark one notification or all notifications as read.
4. Read state updates immediately in the UI and persists through the API.

## State Transition Rules

### Item Transitions

- `open -> under_review`
  - when at least one claim is pending
- `under_review -> open`
  - when all claims are rejected and no approval exists
- `under_review -> claimed`
  - when physical handover is confirmed
- `open -> claimed`
  - not allowed

### Claim Transitions

- `pending -> approved`
  - admin action only
- `pending -> rejected`
  - admin action only
- `approved -> rejected`
  - not allowed

## Operational Edge Cases

- If AI matching fails, the item remains valid and searchable.
- If a user tries to claim a `lost` item, the API must reject the request.
- If a claim is submitted for an already `claimed` item, the API must reject the request.
- If an item has no image, it cannot participate in AI matching until an image is added.
- If multiple claims are pending, the item remains `under_review` until all are resolved or one is handed over.
