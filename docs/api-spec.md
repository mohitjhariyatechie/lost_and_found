# KhojAI API Spec

## Conventions

- base path: `/api/v1`
- auth: bearer access token
- refresh: secure refresh token flow handled by auth endpoints
- success envelope:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

- error envelope:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": {}
  }
}
```

## Auth Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | public | create account |
| `POST` | `/auth/login` | public | create session |
| `POST` | `/auth/refresh` | public | refresh access token |
| `POST` | `/auth/logout` | auth | revoke current session |
| `GET` | `/auth/me` | auth | current user profile |

### `POST /auth/register`

Body:

```json
{
  "fullName": "Aman Verma",
  "rollNumber": "23IT104",
  "branch": "IT",
  "year": 2,
  "email": "aman@example.com",
  "phoneNumber": "9876543210",
  "password": "abc12345"
}
```

### `POST /auth/login`

Body:

```json
{
  "rollNumber": "23IT104",
  "password": "abc12345"
}
```

Response `data`:

```json
{
  "accessToken": "jwt",
  "user": {
    "id": "user_id",
    "role": "user"
  }
}
```

## Item Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/items` | auth | create lost/found item |
| `GET` | `/items` | auth | list items |
| `GET` | `/items/:itemId` | auth | get item detail |
| `PATCH` | `/items/:itemId` | auth | edit own item or admin edit |
| `GET` | `/items/:itemId/matches` | auth | view match suggestions |
| `POST` | `/items/:itemId/claims` | auth | submit claim for found item |

### `POST /items`

Content type: `multipart/form-data`

Fields:

- `type`: `lost` or `found`
- `name`
- `category`
- `description`
- `brand` optional
- `color` optional
- `reportedDate`
- `reportedLocation`
- `depositLocation` required when `type=found`
- `image` optional for `lost`, required for `found`

### `GET /items`

Query parameters:

- `q`
- `type`
- `category`
- `status`
- `reportedLocation`
- `reportedFrom`
- `reportedTo`
- `mine`
- `page`
- `pageSize`

### `PATCH /items/:itemId`

Rules:

- owner may edit only before final resolution
- owner may not change `type`
- admin may edit metadata and operational fields

## Claim Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/claims/me` | auth | list current user's claims |
| `GET` | `/claims/:claimId` | auth | claim detail |

### `POST /items/:itemId/claims`

Body:

```json
{
  "identifyingDescription": "Black zipper pouch inside the front pocket.",
  "lossContext": "Lost near the library reading hall after 4 PM.",
  "identifyingMarks": "Small scratch on the handle",
  "proofImageUrl": null
}
```

## Notification Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/notifications` | auth | list notifications |
| `PATCH` | `/notifications/:notificationId/read` | auth | mark one as read |
| `PATCH` | `/notifications/read-all` | auth | mark all as read |

## Admin Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/admin/dashboard` | admin | dashboard metrics |
| `GET` | `/admin/items` | admin | operational item list |
| `GET` | `/admin/claims` | admin | claim queue |
| `PATCH` | `/admin/claims/:claimId/approve` | admin | approve claim |
| `PATCH` | `/admin/claims/:claimId/reject` | admin | reject claim |
| `PATCH` | `/admin/items/:itemId/handover` | admin | confirm physical handover |
| `PATCH` | `/admin/items/:itemId/recompute-matches` | admin | rerun matching |
| `DELETE` | `/admin/items/:itemId` | admin | permanently delete report and linked workflow data |

### `PATCH /admin/claims/:claimId/approve`

Body:

```json
{
  "note": "Identity and item details verified."
}
```

### `PATCH /admin/claims/:claimId/reject`

Body:

```json
{
  "reason": "Proof does not match the reported item."
}
```

### `PATCH /admin/items/:itemId/handover`

Body:

```json
{
  "note": "Collected from IT office after ID verification."
}
```

### `DELETE /admin/items/:itemId`

Permanently deletes the item report and cascades linked claims, matches, and item-linked notifications.

Response body:

```json
{
  "itemId": "665236cc3bfb4d4cbf51b6e0",
  "deleted": true,
  "deletedClaims": 1,
  "deletedMatches": 2,
  "deletedNotifications": 3,
  "deletedFiles": 1
}
```
