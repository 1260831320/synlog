# Architecture Overview

## 1. Repository Layers

- backend: Spring Boot
- frontend: Vue 3 + Vite + Pinia + Vue Router + Element Plus
- database scripts: `database/mysql`
- documentation: `docs`

## 2. Login Architecture

### Frontend

- `frontend/toolbox/src/modules/system/api.ts` defines the login/session/manual API calls
- `frontend/toolbox/src/api/request.ts` provides unified request handling and token injection
- `frontend/toolbox/src/stores/auth.ts` manages token, user, expiry, and sign-out
- `frontend/toolbox/src/modules/system/mock.ts` provides mock login and manual data

### Backend

- `SecurityConfig` defines stateless security behavior
- `BearerTokenAuthenticationFilter` resolves bearer tokens
- `AuthTokenStore` is the token-store abstraction
- `InMemoryAuthTokenStore` is the default implementation
- `RedisAuthTokenStore` is the reserved Redis implementation

## 3. Manual Delivery

Current state:

- the login page button loads `/api/system/manual/current`
- the backend returns inline manual content
- the frontend displays that content in a dialog

Future state:

- the backend can return OSS metadata or URL
- the frontend button entry remains unchanged

## 4. Why This Shape Was Chosen

- the frontend login flow was completed before the real auth backend was enabled
- the API contract was stabilized early
- Redis support was reserved without forcing Redis for every local run
- the manual entry was fixed on the login page so users can read instructions before sign-in
