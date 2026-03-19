# Synlog User Manual

## 1. What This System Currently Provides

Synlog currently provides:

- a login page
- an inventory ledger entry
- an Excel import task entry
- a manual button on the login page

## 2. Login

The current frontend uses mock data so the UI flow can be completed before the real authentication service is enabled.

Demo account:

- username: `demo.admin`
- password: `toolbox`

Login steps:

1. Open the login page
2. Enter the account and password
3. Click `Enter Console`
4. The page redirects to the main console after sign-in

## 3. Manual Button

The login page includes a `使用手册` button.

Current behavior:

- it calls the manual API
- the API returns the current manual content
- the manual is displayed in a dialog

Future behavior:

- the manual source can move to OSS
- the same button entry remains unchanged
- the backend can switch from inline content to OSS URL metadata

## 4. Main Entries After Login

After login, the current console includes:

- Inventory Ledger
- Import Tasks

## 5. Sign Out

Use the `Sign out` action in the shell header to clear the current login session.

## 6. Current Limitations

- login is still mock-based
- manual content is currently returned inline by the API
- the full permission model is still placeholder-only

## 7. Frequently Asked Questions

### Why can I use a demo account directly?

Because the current stage is focused on UI flow, API contract stability, and frontend/backend integration setup.

### Where will the manual content live later?

The plan is to serve it from OSS, with the backend returning document metadata or a document URL.

### Where is the token stored?

The frontend stores the current token locally, and the backend already reserves a server-side token store abstraction
that can switch to Redis.
