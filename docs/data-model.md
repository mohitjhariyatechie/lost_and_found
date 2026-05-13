# KhojAI Data Model

MongoDB is the source of truth for application state. Collection names use plural nouns.

## Shared Conventions

- `_id` uses MongoDB ObjectId
- timestamps use ISO datetime
- all documents include `createdAt` and `updatedAt`
- enums use lower snake case values

## Enums

### Item Type

- `lost`
- `found`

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

### Matching Status

- `pending`
- `completed`
- `failed`
- `skipped`

## `users`

```json
{
  "_id": "ObjectId",
  "role": "user",
  "fullName": "Aman Verma",
  "rollNumber": "23IT104",
  "branch": "IT",
  "year": 2,
  "email": "aman@example.com",
  "phoneNumber": "9876543210",
  "passwordHash": "bcrypt_hash",
  "createdAt": "date",
  "updatedAt": "date"
}
```

Indexes:

- unique on `rollNumber`
- unique on `email`

## `sessions`

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "refreshTokenHash": "string",
  "expiresAt": "date",
  "revokedAt": null,
  "userAgent": "string",
  "ipAddress": "string",
  "createdAt": "date",
  "updatedAt": "date"
}
```

Indexes:

- index on `userId`
- index on `expiresAt`

## `items`

```json
{
  "_id": "ObjectId",
  "type": "lost",
  "status": "open",
  "name": "Black backpack",
  "category": "bags",
  "description": "Large black backpack with laptop sleeve",
  "brand": "Wildcraft",
  "color": "black",
  "reportedDate": "date",
  "reportedLocation": "Library",
  "depositLocation": null,
  "imagePath": "storage/items/2026/05/file.jpg",
  "thumbnailPath": "storage/items/2026/05/file-thumb.jpg",
  "imageHash": "string",
  "embeddingVector": [],
  "embeddingVersion": "open_clip_vit_b_32",
  "matchingStatus": "completed",
  "reportedByUserId": "ObjectId",
  "currentApprovedClaimId": null,
  "handedOverAt": null,
  "statusHistory": [
    {
      "status": "open",
      "changedAt": "date",
      "changedByUserId": "ObjectId",
      "note": "Item created"
    }
  ],
  "createdAt": "date",
  "updatedAt": "date"
}
```

Rules:

- `depositLocation` is required when `type=found`
- `imagePath` is required when `type=found`
- `embeddingVector` is empty when no image exists

Indexes:

- index on `type`
- index on `status`
- index on `category`
- index on `reportedDate`
- index on `reportedByUserId`
- text index on `name`, `description`, `reportedLocation`

## `claims`

```json
{
  "_id": "ObjectId",
  "itemId": "ObjectId",
  "claimantUserId": "ObjectId",
  "status": "pending",
  "identifyingDescription": "string",
  "lossContext": "string",
  "identifyingMarks": "string",
  "proofImageUrl": null,
  "reviewedByUserId": null,
  "reviewNote": null,
  "reviewedAt": null,
  "statusHistory": [
    {
      "status": "pending",
      "changedAt": "date",
      "changedByUserId": "ObjectId",
      "note": "Claim created"
    }
  ],
  "createdAt": "date",
  "updatedAt": "date"
}
```

Indexes:

- index on `itemId`
- index on `claimantUserId`
- index on `status`

## `matches`

```json
{
  "_id": "ObjectId",
  "sourceItemId": "ObjectId",
  "candidateItemId": "ObjectId",
  "score": 0.84,
  "modelName": "open_clip_vit_b_32",
  "status": "suggested",
  "generatedAt": "date",
  "createdAt": "date",
  "updatedAt": "date"
}
```

Indexes:

- compound index on `sourceItemId`, `candidateItemId`
- index on `status`
- index on `score`

## `notifications`

```json
{
  "_id": "ObjectId",
  "recipientUserId": "ObjectId",
  "type": "claim_approved",
  "title": "Claim approved",
  "message": "Your claim has been approved. Visit the office for pickup.",
  "linkPath": "/claims/claim_id",
  "isRead": false,
  "createdAt": "date",
  "updatedAt": "date"
}
```

Indexes:

- index on `recipientUserId`
- index on `isRead`
- index on `createdAt`
