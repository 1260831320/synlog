# ToolBox Frontend Workspace

This directory is reserved for ToolBox frontend source code.

Recommended responsibilities:
- `src/`: application source code
- `public/`: static assets copied as-is during frontend build
- `src/api/`: frontend API request wrappers
- `src/assets/`: local images, icons, and fonts
- `src/components/`: reusable UI components
- `src/layouts/`: page layout shells
- `src/router/`: frontend routing
- `src/styles/`: global styles and theme variables
- `src/utils/`: shared utilities
- `src/views/`: page-level views

Suggested flow:
1. Develop frontend code here.
2. Build the frontend bundle.
3. Publish build output into `src/main/resources/static/toolbox/` when integrating with the Java backend.
