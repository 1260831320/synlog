# Synlog

Synlog is an internal workspace that combines a Spring Boot backend, a Vue frontend, and MySQL bootstrap scripts.
The current delivery includes a complete frontend login flow, mock-based authentication for UI integration,
reserved backend authentication/manual APIs, and a first-pass user manual/document set.

## Repository Structure

- `src/`: Spring Boot backend source
- `frontend/toolbox`: Vue 3 + Vite frontend workspace
- `database/mysql`: MySQL bootstrap scripts
- `docs`: user manual, API contract, development notes, and architecture overview

## Current Scope

- Frontend login page with mock sign-in flow
- Login/session/manual API contracts shared between frontend and backend
- Backend scaffold based on Spring Security with reserved Redis token storage
- Manual entry button on the login page, with a future OSS-based manual source reserved

## Quick Start

### Backend

```bash
mvn spring-boot:run
```

Default URL: `http://localhost:8080`

### Frontend

```bash
cd frontend/toolbox
npm install
npm run dev
```

Default URL: `http://localhost:5173`

Use `frontend/toolbox/.env.example` as the local environment template.

## Verification

- Frontend build: `cmd /c npm run build`
- Backend test: `mvn test`

## Document Index

- [Documentation Overview](docs/README.md)
- [User Manual](docs/user-manual.md)
- [Auth and Manual API Contract](docs/auth-and-manual-api.md)
- [Development Guide](docs/development-guide.md)
- [Architecture Overview](docs/architecture.md)
