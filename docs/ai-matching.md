# KhojAI AI Matching Spec

This file defines the internal image matching service used by the API.

## Goal

Generate embeddings for item images and rank opposite-type items by similarity so the API can store suggested matches for user and admin review.

## Locked AI Stack

- Python 3.11
- FastAPI
- PyTorch
- open_clip
- Pillow
- NumPy

## Model Decision

- model family: `open_clip`
- model name: `ViT-B-32`
- output: normalized embedding vector
- embedding version string stored in MongoDB: `open_clip_vit_b_32`

## Service Boundary

The AI service is internal only. The browser never calls it directly.

### Health Endpoint

`GET /health/live`

Response:

```json
{
  "status": "ok"
}
```

### Embedding Endpoint

`POST /internal/v1/embeddings`

Body:

```json
{
  "itemId": "item_id",
  "imagePath": "storage/items/2026/05/file.jpg"
}
```

Response:

```json
{
  "itemId": "item_id",
  "modelName": "open_clip_vit_b_32",
  "embedding": [0.12, 0.44, 0.03]
}
```

### Search Endpoint

`POST /internal/v1/search`

Body:

```json
{
  "sourceItemId": "item_id",
  "sourceEmbedding": [0.12, 0.44, 0.03],
  "candidateItems": [
    {
      "itemId": "candidate_id",
      "embedding": [0.11, 0.40, 0.09]
    }
  ],
  "threshold": 0.72,
  "topK": 5
}
```

Response:

```json
{
  "sourceItemId": "item_id",
  "matches": [
    {
      "itemId": "candidate_id",
      "score": 0.84
    }
  ]
}
```

## Matching Rules

- compare only opposite item types
- compare only candidate items with:
  - status `open` or `under_review`
  - image present
  - embedding available
- top `5` results are returned
- minimum stored score is `0.72`

## Trigger Rules

Matching runs when:

- a new lost item with image is created
- a new found item with image is created
- an item image is replaced
- an admin manually triggers recompute

## Failure Rules

- If embedding generation fails, the API sets `matchingStatus=failed`.
- AI failure must never roll back the item creation request.
- Failed items can be recomputed later through admin action.

## Performance Targets

- embedding generation within 2 seconds for a single image
- similarity ranking within 2 seconds for up to 10,000 candidates using precomputed embeddings

## Ownership Rules

- The AI service does not change item or claim state.
- The AI service does not write to MongoDB.
- The API is responsible for storing embeddings, matches, and notifications.
