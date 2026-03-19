# Auth and Manual API Contract

## 1. Unified Response Shape

All APIs return:

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

Rules:

- `code = 0` means success
- non-zero codes mean failure
- `message` is the displayable message
- `data` is the business payload

## 2. Authentication APIs

### POST `/api/auth/login`

Purpose: sign in with username and password.

Request:

```json
{
  "username": "demo.admin",
  "password": "toolbox"
}
```

Response:

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "syn_xxx",
    "tokenType": "Bearer",
    "expiresAt": "2026-03-19T08:00:00Z",
    "user": {
      "id": 1,
      "username": "demo.admin",
      "name": "System Admin",
      "roleName": "Platform Admin"
    }
  }
}
```

### POST `/api/auth/logout`

Purpose: invalidate the current token.

Header:

```text
Authorization: Bearer <token>
```

### GET `/api/auth/session`

Purpose: fetch the current authenticated session.

Header:

```text
Authorization: Bearer <token>
```

## 3. Manual API

### GET `/api/system/manual/current`

Purpose: fetch the current manual content used by the login-page manual button.

Response fields:

- `title`
- `version`
- `summary`
- `sourceType`: `INLINE` or `OSS_URL`
- `contentType`: `TEXT` or `MARKDOWN`
- `content`
- `ossUrl`
- `lastUpdatedAt`

## 4. Current Implementation Notes

- frontend uses mock mode by default
- frontend paths match backend API paths
- backend already exposes auth and manual endpoints
- token storage defaults to memory and can later switch to Redis

## 5. Planned Evolution

### Authentication

- connect to a real user store
- move sign-in to a real Spring Security authentication flow
- store tokens in Redis for expiration and invalidation

### Manual Delivery

- move manual content to OSS
- keep the same frontend button entry
- let the backend return OSS metadata or URL
