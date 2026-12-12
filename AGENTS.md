# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Development Commands

```bash
# Start development server
pnpm dev

# Type check and build for production
pnpm build

# Preview production build
pnpm preview

# Run linting and formatting (Biome)
pnpm check
```

## Architecture Overview

This is an Astro-based personal website/blog using the Aria template. Key architectural elements:

### Content Management
- **Blog posts**: Markdown files in `src/content/post/` with frontmatter schema defined in `src/content/config.js`
- **Collections**: JSON data files in `src/collections/` for menu items, projects, and experiences
- **Content schema**: Posts require `title`, `description`, and `dateFormatted` fields

### Page Structure
- **Layouts**: Main layout in `src/layouts/main.astro` handles site-wide structure, dark mode, and meta tags
- **Pages**: Astro pages in `src/pages/` with dynamic routing for blog posts via `[slug].astro`
- **Components**: Reusable Astro components in `src/components/` organized by function

### Styling & Theming
- **Tailwind CSS**: Primary styling framework with dark mode support
- **Dark mode**: Implemented via localStorage persistence and inline script to prevent flicker
- **Typography**: Uses `@tailwindcss/typography` for prose styling

### Asset Management
- **Images**: Stored in `public/assets/images/` with organized subdirectories for different content types
- **Static assets**: CSS and JS files in `src/assets/`

### Development Tools
- **Biome**: Handles linting, formatting, and import organization
- **TypeScript**: Full TypeScript support with strict checking
- **Package manager**: Uses pnpm (specified in package.json)

### Important Files
- `src/collections/menu.json`: Site navigation structure
- `src/content/config.js`: Content schema definitions
- `biome.json`: Linting and formatting configuration
- `astro.config.mjs`: Astro configuration with Tailwind integration

When making changes, maintain the existing content structure and component patterns. All blog posts should follow the established frontmatter schema, and new components should follow the existing Astro patterns.