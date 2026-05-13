# KhojAI Architecture

## Chosen Architecture

KhojAI is a three-service system:

1. `web` - React + Vite single-page application
2. `api` - Node.js + Express REST API
3. `ai-matching` - internal Python service for embeddings and similarity scoring

Persistent state lives in MongoDB. Uploaded media is stored on the local filesystem in v1.

## Logical Topology

```text
React Web App
    |
    v
Express API --------------------> MongoDB
    |
    +---------------------------> Local media storage
    |
    +---------------------------> Python AI service
```

## Responsibility Split

### Web App

- authentication screens
- lost/found report forms
- item listing and item detail views
- claim submission
- notification center
- admin dashboard and claim review UI

### Express API

- authentication and session management
- validation and authorization
- item CRUD
- claim workflow
- notification creation
- dashboard aggregation
- orchestration of AI calls
- persistence to MongoDB

### Python AI Service

- image preprocessing
- embedding generation
- cosine similarity ranking
- returning ranked candidate matches

The AI service does not write directly to MongoDB. The API service remains the only writer to application state.

### MongoDB

- stores users, sessions, items, claims, matches, and notifications
- stores status histories and operational metadata

### Local Media Storage

- stores original item images
- stores generated thumbnails
- base path: `storage/items/`

## Core Data Flows

### Create Lost Item

1. User submits the form in the web app.
2. API validates payload and saves image if present.
3. API creates the item record in MongoDB.
4. If an image exists, API calls the AI service for embedding generation and similarity search.
5. API stores embedding metadata and match suggestions.
6. API creates notifications for relevant users when matches are found.

### Create Found Item

1. User submits found item details with image and deposit location.
2. API validates the request and stores the image.
3. API creates the item record with status `open`.
4. API calls AI matching against open or under_review lost items with images.
5. API stores suggested matches and creates notifications if applicable.

### Claim Review

1. User submits a claim on a found item.
2. API saves the claim with status `pending`.
3. Item moves to `under_review`.
4. Admin reviews the claim from the dashboard.
5. Admin approves or rejects the claim.
6. On approval, item stays `under_review` until handover confirmation.
7. On handover confirmation, item becomes `claimed`.

## Deployment Shape

### Development

- web app: port `5173`
- API: port `4000`
- AI service: port `8000`
- MongoDB: port `27017`

### Production

- web app served as static assets
- API served behind `/api`
- AI service available only on the internal network
- MongoDB available only to the API service

## Security Architecture

- bcrypt password hashing
- JWT access token for API calls
- refresh token rotation stored in a `sessions` collection
- role-based route guards
- upload validation by MIME type and file size
- no direct browser access to internal AI endpoints

## Media Strategy

- Files are stored on disk and referenced by relative path in MongoDB.
- MongoDB never stores raw image binaries.
- Thumbnails are generated on upload for fast list rendering.
- The storage contract is abstract enough to move to object storage later without changing the API shape.

## Operational Rules

- The API service is the source of truth for workflow transitions.
- The AI service is stateless and replaceable.
- The web app never talks to MongoDB or the AI service directly.
- Matching is advisory only; admin review is authoritative.

## Observability

- API logs: request id, user id, route, duration, outcome
- AI logs: request id, item id, model name, duration, match count
- Admin-visible dashboards use database aggregates rather than log scraping
