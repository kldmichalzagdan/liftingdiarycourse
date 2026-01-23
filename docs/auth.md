# Authentication Guidelines

> **CRITICAL**: This project uses **Clerk** for all authentication. These guidelines are mandatory.

## Authentication Provider

### Clerk Only

**ALL authentication in this application MUST be handled by Clerk.**

- ✅ Use Clerk for authentication and user management
- ❌ **DO NOT** implement custom authentication
- ❌ **DO NOT** use other auth providers (NextAuth, Auth0, etc.)
- ❌ **DO NOT** store passwords or user credentials manually

---

## Environment Setup

### Required Environment Variables

Create `.env` with your Clerk API keys from the [Clerk Dashboard](https://dashboard.clerk.com/last-active?path=api-keys):

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key_here
CLERK_SECRET_KEY=your_secret_key_here
```

> ⚠️ **NEVER** commit `.env` to version control. It is already in `.gitignore`.

---

## Server-Side Authentication

### Getting the Authenticated User

**In Server Components and Server Actions**, use the `auth()` helper from `@clerk/nextjs/server`:

```typescript
// ✅ CORRECT: Server-side auth
import { auth } from '@clerk/nextjs/server';

export default async function Page() {
  const { userId } = await auth();

  if (!userId) {
    // Handle unauthenticated state
    redirect('/sign-in');
  }

  // Use userId for data fetching
  const workouts = await getWorkoutsForUser(userId);

  return <div>...</div>;
}
```

```typescript
// ❌ WRONG: Using client hooks in Server Components
import { useUser } from '@clerk/nextjs'; // This won't work in Server Components!

export default async function Page() {
  const { user } = useUser(); // ERROR!
}
```

### Server Actions

```typescript
// ✅ CORRECT: Auth in Server Actions
'use server';

import { auth } from '@clerk/nextjs/server';

export async function createWorkout(data: WorkoutData) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  // Proceed with authenticated action
  await insertWorkout({ ...data, userId });
}
```

---

## Client-Side Authentication

### Getting User Data in Client Components

**In Client Components**, use the `useUser` hook from `@clerk/nextjs`:

```typescript
// ✅ CORRECT: Client-side auth
'use client';

import { useUser } from '@clerk/nextjs';

export default function ProfileButton() {
  const { user, isLoaded, isSignedIn } = useUser();

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  if (!isSignedIn) {
    return <SignInButton />;
  }

  return <div>Hello, {user.firstName}!</div>;
}
```

```typescript
// ❌ WRONG: Using server auth in Client Components
'use client';

import { auth } from '@clerk/nextjs/server'; // Won't work in client!
```

---

## Clerk UI Components

### Available Components

Use Clerk's pre-built components for authentication UI:

```typescript
import {
  SignInButton,
  SignUpButton,
  SignOutButton,
  UserButton,
  SignedIn,
  SignedOut,
} from '@clerk/nextjs';
```

### Conditional Rendering

```typescript
// ✅ CORRECT: Using SignedIn/SignedOut for conditional rendering
import { SignedIn, SignedOut, UserButton, SignInButton } from '@clerk/nextjs';

export function Header() {
  return (
    <header>
      <SignedIn>
        <UserButton />
      </SignedIn>
      <SignedOut>
        <SignInButton />
      </SignedOut>
    </header>
  );
}
```

```typescript
// ❌ WRONG: Manual auth state checking for simple UI toggles
'use client';

import { useUser } from '@clerk/nextjs';

export function Header() {
  const { isSignedIn } = useUser();

  // Unnecessary when SignedIn/SignedOut components exist
  return isSignedIn ? <UserButton /> : <SignInButton />;
}
```

---

## Middleware Configuration

### Protected Routes

The middleware is configured in `proxy.ts` (Next.js 16+ uses `proxy.ts` instead of `middleware.ts`):

```typescript
// proxy.ts
import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
```

---

## Security Requirements

### User ID Source

> 🔒 **CRITICAL**: ALWAYS get the user ID from `auth()` or `useUser()`, NEVER from request parameters or user input.

```typescript
// ✅ CORRECT: User ID from authenticated session
const { userId } = await auth();
const workouts = await getWorkoutsForUser(userId);
```

```typescript
// ❌ WRONG: User ID from request params - SECURITY VULNERABILITY
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId'); // NEVER DO THIS!

  const workouts = await getWorkoutsForUser(userId);
}
```

### Authentication Checks

Always verify authentication before accessing protected resources:

```typescript
// ✅ CORRECT: Always check auth before data access
export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  // Safe to proceed
  const data = await getUserData(userId);
}
```

---

## Import Reference

| Context | Import From | What to Use |
|---------|-------------|-------------|
| Server Components | `@clerk/nextjs/server` | `auth()` |
| Server Actions | `@clerk/nextjs/server` | `auth()` |
| Client Components | `@clerk/nextjs` | `useUser()`, `useAuth()` |
| UI Components | `@clerk/nextjs` | `SignInButton`, `UserButton`, etc. |

---

## Summary

| Requirement | Standard |
|-------------|----------|
| Authentication Provider | **Clerk only** |
| Server-side auth | `auth()` from `@clerk/nextjs/server` |
| Client-side auth | `useUser()` from `@clerk/nextjs` |
| User ID source | **ALWAYS from auth session, NEVER from params** |
| Custom auth implementation | **NOT ALLOWED** |

**Failure to follow these guidelines will result in security vulnerabilities.**
