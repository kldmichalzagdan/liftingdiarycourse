# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Lifting Diary Course** application built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4. The project is in its initial state, freshly bootstrapped from `create-next-app`.

## ⚠️ IMPORTANT: Documentation First

**Before generating any code, ALWAYS check the `/docs` directory for relevant documentation.**

The `/docs` folder contains project-specific guidelines, patterns, and conventions that must be followed. When working on any feature or component:

1. **First**, search for and read any relevant docs in `/docs` (e.g., `docs/ui.md` for UI components)
2. **Then**, follow the patterns and conventions documented there
3. **Only then**, proceed with code generation

This ensures consistency across the codebase and adherence to project-specific standards.

## Development Commands

```bash
# Start development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server (run build first)
npm start

# Run linter
npm run lint
```

## Architecture

### Framework & Routing
- **Next.js 16 App Router**: All routes are file-based in the `app/` directory
- **Server Components by default**: Components are React Server Components unless marked with `'use client'`
- **TypeScript**: Strict mode enabled, path alias `@/*` maps to project root

### Styling
- **Tailwind CSS v4**: Uses PostCSS plugin architecture (`@tailwindcss/postcss`)
- **Global styles**: Located in `app/globals.css`
- **Font optimization**: Uses `next/font` with Geist Sans and Geist Mono fonts
- **Dark mode support**: Tailwind's `dark:` classes are configured

### Project Structure
```
app/
  ├── layout.tsx      # Root layout with fonts and metadata
  ├── page.tsx        # Home page (/)
  └── globals.css     # Global Tailwind styles

public/             # Static assets (SVGs, images)
```

### Key Configuration
- **TypeScript**: Target ES2017, strict mode, module resolution set to "bundler"
- **ESLint**: Uses Next.js recommended configs (core-web-vitals + TypeScript)
- **Next.js config**: Currently empty (`next.config.ts`)

## Authentication

This project uses **Clerk** for authentication and user management.

### Environment Setup
Create `.env.local` (already gitignored) with your Clerk API keys from the [Clerk Dashboard](https://dashboard.clerk.com/last-active?path=api-keys):

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key_here
CLERK_SECRET_KEY=your_secret_key_here
```

### Clerk Configuration
- **Middleware**: `proxy.ts` uses `clerkMiddleware()` from `@clerk/nextjs/server` (Next.js 16+ uses `proxy.ts` instead of `middleware.ts`)
- **Provider**: App wrapped with `<ClerkProvider>` in `app/layout.tsx`
- **Components**: Available Clerk components include `<SignInButton>`, `<SignUpButton>`, `<UserButton>`, `<SignedIn>`, `<SignedOut>`

### Server-side Auth
For server components and API routes, use auth helpers from `@clerk/nextjs/server`:

```typescript
import { auth } from '@clerk/nextjs/server';

export default async function Page() {
  const { userId } = await auth();
  // Access user data
}
```

### Client-side Auth
For client components, use hooks from `@clerk/nextjs`:

```typescript
'use client';
import { useUser } from '@clerk/nextjs';

export default function Component() {
  const { user } = useUser();
  // Access user data
}
```

## Development Guidelines

### **CRITICAL: Documentation-First Approach**

**ALWAYS refer to the relevant documentation file in the `/docs` directory BEFORE generating any code.**

- The `/docs` directory contains authoritative reference documentation for all libraries, frameworks, and tools used in this project
- When implementing features or writing code that involves specific technologies (UI components, authentication, routing, etc.), you MUST:
  1. First read the corresponding documentation file in `/docs` (e.g., `docs/ui.md` for UI components)
  2. Follow the patterns, examples, and best practices documented there
  3. Use the exact imports, syntax, and conventions shown in the docs
- This ensures consistency with the latest API versions and project-specific conventions
- If documentation doesn't exist for a technology you need, consult official sources and consider adding documentation to `/docs`

### Adding New Routes
Create new folders/files in `app/` following Next.js App Router conventions:
- `app/about/page.tsx` → `/about` route
- `app/workout/[id]/page.tsx` → `/workout/:id` dynamic route
- `app/api/workouts/route.ts` → `/api/workouts` API endpoint

### Component Development
- Default to Server Components for better performance
- Add `'use client'` directive only when needed (useState, useEffect, event handlers, etc.)
- Import from `next/image` for optimized images
- Use TypeScript types/interfaces for props

### Styling Approach
- Tailwind utility classes for styling (responsive with `sm:`, `md:`, `lg:` prefixes)
- Dark mode variants with `dark:` prefix
- Geist Sans is the primary font, Geist Mono for code/monospace text
