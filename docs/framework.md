# KhojAI Framework and Implementation Stack

This file locks the concrete implementation stack and project structure for future development.

## Locked Stack

### Frontend

- React 18
- Vite
- React Router
- TanStack Query
- React Hook Form
- Zod
- Tailwind CSS

### Backend

- Node.js 20 LTS
- Express
- Mongoose
- Zod
- Multer
- bcrypt
- jsonwebtoken

### AI Service

- Python 3.11
- FastAPI
- PyTorch
- open_clip
- Pillow
- NumPy

### Testing and Quality

- web: Vitest + React Testing Library
- API: Vitest + Supertest
- AI service: Pytest
- linting: ESLint
- formatting: Prettier

## Package and Runtime Decisions

- Use `npm` for JavaScript packages.
- Use a Python virtual environment for the AI service.
- Keep web, API, and AI service in one repository but separate runtime boundaries.

## Target Repository Layout

```text
/
  README.md
  requirements.md
  architecture.md
  workflow.md
  framework.md
  ui-tech.md
  api-spec.md
  data-model.md
  ai-matching.md
  docs/
  apps/
    web/
    api/
  services/
    ai-matching/
  storage/
    items/
```

## Web App Structure

```text
apps/web/src/
  app/
  pages/
  components/
  features/
  services/
  hooks/
  lib/
  styles/
```

Rules:

- `pages/` owns route-level screens
- `components/` owns reusable UI primitives and shared layout
- `features/` owns feature-specific forms, tables, and panels
- `services/` owns API client code
- `lib/` owns auth helpers, query configuration, and utility functions

## API Structure

```text
apps/api/src/
  config/
  middleware/
  modules/
    auth/
    items/
    claims/
    notifications/
    admin/
    matches/
  services/
  utils/
```

Rules:

- each module owns route, controller, service, validation, and model glue
- business rules live in services, not route handlers
- API responses use a shared success and error envelope
- Mongo access happens only in the API app

## AI Service Structure

```text
services/ai-matching/app/
  api/
  core/
  services/
  schemas/
```

Rules:

- FastAPI exposes only internal endpoints
- model loading happens once on service startup
- service remains stateless; no direct Mongo writes

## Naming and Data Conventions

- MongoDB fields use `camelCase`
- JSON payloads use `camelCase`
- enums are lower snake case values, for example `under_review`
- route names use kebab-free REST resource paths, for example `/api/v1/items`

## Environment Variables

### Web

- `VITE_API_BASE_URL`

### API

- `PORT`
- `MONGODB_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `ACCESS_TOKEN_TTL_MINUTES`
- `REFRESH_TOKEN_TTL_DAYS`
- `MEDIA_ROOT`
- `AI_SERVICE_BASE_URL`

### AI Service

- `PORT`
- `MODEL_NAME`
- `IMAGE_SIZE`

## Build Order

1. auth and sessions
2. users and item creation
3. search and listing
4. claims and admin review
5. AI embedding and matching
6. notifications
7. dashboard analytics
