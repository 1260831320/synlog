# Repository Working Notes

## Scope

This repository now contains:

- Java backend work under the repository root
- Frontend work under `frontend/toolbox`
- MySQL bootstrap scripts under `database/mysql`
- Project and user documentation under `docs`

## Branching

- Do not work directly on `develop`.
- Start feature work from a dedicated `feature/*` branch.
- Merge back to `develop` only after the feature is complete and verified.

## Database conventions

- MySQL schema name: `synlog`
- Table prefix: `tb_`
- Keep MySQL scripts under `database/mysql`
- Prefer incremental SQL scripts instead of ad hoc manual changes

## Data model strategy

- Stable business fields should use explicit table columns.
- Excel raw rows must be retained for traceability.
- Fields beyond the current fixed schema should go into JSON extension fields.
- Field metadata should be registered in a definition table before frontend/backend usage expands around it.

## Search tooling

- Prefer `rg` for text search and `rg --files` for file listing when available.
- If the current terminal cannot resolve `rg`, check whether ripgrep is on `PATH` first, then temporarily fall back to PowerShell `Get-ChildItem` / `Select-String`.

## AGENTS maintenance

- Update this `AGENTS.md` after each major feature is implemented.
- Major features include database model changes, backend module bootstrap, import workflow milestones, and frontend architecture shifts.

## Recent updates

- 2026-03-19: Added Spring Boot auth/manual backend scaffold, pluggable token store structure for Spring Security + Redis, login-page manual entry, and initial docs under `docs`.
- 2026-03-19: Rebuilt `frontend/toolbox` into a narrative, product-grade dark UI shell with refreshed route/layout structure, immersive login, motion/reveal system, and redesigned inventory/import task views.
- 2026-03-19: 将面向用户的界面文案、API 提示和项目文档统一调整为中文，并保留 Spring Security、Redis、Mock、API、Token、OSS 等专业术语。
- 2026-03-20: Reworked `frontend/toolbox` into a blue-white enterprise toolbox portal with public home/intro/manual routes, a simplified login screen, protected `/workspace/*` business routes, and restrained backend-style inventory/import pages.
- 2026-03-20: Added sticky top navigation for public pages, a fixed left-side workspace module rail, and Enter-to-submit behavior on the login page, then merged and pushed the result to `origin/develop`.
- 2026-03-20: Added a collapsible workspace sidebar and initial-loading UI hints for business pages so tables keep more horizontal space and no longer flash temporary `0` values before data arrives, then merged and pushed the result to `origin/develop`.
- 2026-03-21: Updated frontend manual content and public/workspace copy so the interface now centers on inventory ledger work, Excel import tracking, and document lookup.
