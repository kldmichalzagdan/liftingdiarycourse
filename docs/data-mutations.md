# Data Mutations Guidelines

> **CRITICAL**: These guidelines are mandatory and must be followed without exception.

## Server Actions Only

**ALL data mutations within this application MUST be done via Server Actions.**

### DO NOT mutate data via:
- Route Handlers (`/api/*`)
- Client-side fetches
- Direct database calls in components
- Any other method

### DO mutate data via:
- Server Actions in colocated `actions.ts` files

---

## Colocated Server Actions

**All server actions MUST be defined in colocated `actions.ts` files.**

### File Structure

Server actions should be colocated with the page or feature they serve:

```
app/
  workouts/
    page.tsx
    actions.ts      # Server actions for workouts
  workouts/[id]/
    page.tsx
    actions.ts      # Server actions for single workout
  exercises/
    page.tsx
    actions.ts      # Server actions for exercises
```

### Server Action Definition

```tsx
// app/workouts/actions.ts
"use server";

import { createWorkout, updateWorkout, deleteWorkout } from "@/data/workouts";

export async function createWorkoutAction(data: CreateWorkoutInput) {
  // Implementation
}

export async function updateWorkoutAction(data: UpdateWorkoutInput) {
  // Implementation
}

export async function deleteWorkoutAction(data: DeleteWorkoutInput) {
  // Implementation
}
```

---

## Typed Parameters (No FormData)

**Server action parameters MUST be typed. FormData is NOT allowed.**

### WRONG: Using FormData

```tsx
// actions.ts
"use server";

export async function createWorkoutAction(formData: FormData) {
  const name = formData.get("name") as string;
  const date = formData.get("date") as string;
  // ...
}
```

### CORRECT: Using Typed Parameters

```tsx
// actions.ts
"use server";

interface CreateWorkoutInput {
  name: string;
  date: Date;
  exercises: string[];
}

export async function createWorkoutAction(data: CreateWorkoutInput) {
  const { name, date, exercises } = data;
  // ...
}
```

---

## Zod Validation

**ALL server actions MUST validate their arguments using Zod.**

### Requirements:

1. Define a Zod schema for every server action input
2. Parse and validate input at the start of every server action
3. Return appropriate errors for validation failures

### Implementation

```tsx
// app/workouts/actions.ts
"use server";

import { z } from "zod";
import { createWorkout } from "@/data/workouts";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

const createWorkoutSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  date: z.coerce.date(),
  exercises: z.array(z.string().uuid()).min(1, "At least one exercise is required"),
});

type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;

export async function createWorkoutAction(data: CreateWorkoutInput) {
  // 1. Validate input
  const parsed = createWorkoutSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.flatten(),
    };
  }

  // 2. Authenticate user
  const { userId } = await auth();

  if (!userId) {
    return {
      success: false,
      error: "Unauthorized",
    };
  }

  // 3. Call data layer helper function
  const workout = await createWorkout({
    ...parsed.data,
    userId,
  });

  // 4. Revalidate cache
  revalidatePath("/workouts");

  return {
    success: true,
    data: workout,
  };
}
```

### WRONG: No Validation

```tsx
// actions.ts
"use server";

export async function createWorkoutAction(data: CreateWorkoutInput) {
  // Directly using unvalidated data - NO!
  const workout = await createWorkout(data);
  return workout;
}
```

---

## Data Layer Helper Functions

**All database mutations MUST be done via helper functions in the `/data` directory.**

### Requirements:

1. **Create helper functions in `/data`** - Every database mutation must have a dedicated helper function
2. **Use Drizzle ORM** - All mutations must use Drizzle ORM
3. **DO NOT USE RAW SQL** - Raw SQL queries are strictly prohibited
4. **Server actions call data helpers** - Server actions must not contain direct database calls

### CORRECT: Helper Function in /data Directory

```tsx
// /data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

interface CreateWorkoutData {
  name: string;
  date: Date;
  exercises: string[];
  userId: string;
}

export async function createWorkout(data: CreateWorkoutData) {
  const [workout] = await db
    .insert(workouts)
    .values({
      name: data.name,
      date: data.date,
      userId: data.userId,
    })
    .returning();

  return workout;
}

export async function updateWorkout(
  workoutId: string,
  userId: string,
  data: Partial<CreateWorkoutData>
) {
  const [workout] = await db
    .update(workouts)
    .set(data)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include user filter
      )
    )
    .returning();

  return workout;
}

export async function deleteWorkout(workoutId: string, userId: string) {
  await db
    .delete(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include user filter
      )
    );
}
```

### WRONG: Database Call Directly in Server Action

```tsx
// actions.ts
"use server";

import { db } from "@/db";
import { workouts } from "@/db/schema";

export async function createWorkoutAction(data: CreateWorkoutInput) {
  // Direct database call - NO!
  const workout = await db.insert(workouts).values(data).returning();
  return workout;
}
```

---

## User Data Isolation

> **SECURITY CRITICAL**: A logged-in user can ONLY modify their own data.

### Mandatory Requirements:

1. **Every mutation MUST verify the authenticated user**
2. **All update/delete operations MUST filter by userId**
3. **Never trust user-provided IDs without ownership verification**

```tsx
// CORRECT: Update with user verification
export async function updateWorkout(
  workoutId: string,
  userId: string,
  data: UpdateWorkoutData
) {
  const [workout] = await db
    .update(workouts)
    .set(data)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS verify ownership
      )
    )
    .returning();

  return workout;
}
```

```tsx
// WRONG: No ownership verification - SECURITY VULNERABILITY
export async function updateWorkout(workoutId: string, data: UpdateWorkoutData) {
  const [workout] = await db
    .update(workouts)
    .set(data)
    .where(eq(workouts.id, workoutId)) // Missing userId check!
    .returning();

  return workout;
}
```

---

## No Server-Side Redirects

**Server actions MUST NOT use `redirect()` from Next.js. All redirects MUST be handled client-side.**

### Rule

The `redirect()` function from `next/navigation` should NOT be called within server actions. Instead, server actions should return a success indicator, and the client component should handle navigation using `useRouter()` after the action resolves.

### Rationale

1. **Better error handling** - Client-side redirects allow proper error handling before navigation
2. **User feedback** - Enables showing loading states and success messages
3. **Predictable behavior** - Avoids issues with redirect() throwing errors in server actions
4. **Testability** - Easier to test server actions that return values instead of redirecting

### WRONG: Using redirect() in Server Action

```tsx
// actions.ts
"use server";

import { redirect } from "next/navigation";
import { createWorkout } from "@/data/workouts";

export async function createWorkoutAction(data: CreateWorkoutInput) {
  // ... validation and mutation logic

  const workout = await createWorkout(data);

  revalidatePath("/workouts");

  // DON'T DO THIS - No redirect in server actions!
  redirect("/workouts");
}
```

### CORRECT: Client-Side Redirect After Action

```tsx
// actions.ts
"use server";

import { createWorkout } from "@/data/workouts";
import { revalidatePath } from "next/cache";

export async function createWorkoutAction(data: CreateWorkoutInput) {
  // ... validation logic

  const workout = await createWorkout(data);

  revalidatePath("/workouts");

  // Return success with data - let client handle redirect
  return { success: true, data: workout };
}
```

```tsx
// component.tsx
"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createWorkoutAction } from "./actions";

export function WorkoutForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (data: FormData) => {
    startTransition(async () => {
      const result = await createWorkoutAction(data);

      if (result.success) {
        // Handle redirect on client side after successful action
        router.push("/workouts");
      } else {
        // Handle errors
        setErrors(result.error);
      }
    });
  };

  // ... rest of component
}
```

---

## Complete Example

### Data Layer (`/data/workouts.ts`)

```tsx
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

interface CreateWorkoutData {
  name: string;
  date: Date;
  userId: string;
}

interface UpdateWorkoutData {
  name?: string;
  date?: Date;
}

export async function createWorkout(data: CreateWorkoutData) {
  const [workout] = await db
    .insert(workouts)
    .values(data)
    .returning();

  return workout;
}

export async function updateWorkout(
  workoutId: string,
  userId: string,
  data: UpdateWorkoutData
) {
  const [workout] = await db
    .update(workouts)
    .set(data)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId)
      )
    )
    .returning();

  return workout ?? null;
}

export async function deleteWorkout(workoutId: string, userId: string) {
  const [deleted] = await db
    .delete(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId)
      )
    )
    .returning();

  return deleted ?? null;
}
```

### Server Actions (`app/workouts/actions.ts`)

```tsx
"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createWorkout, updateWorkout, deleteWorkout } from "@/data/workouts";

// Schemas
const createWorkoutSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  date: z.coerce.date(),
});

const updateWorkoutSchema = z.object({
  workoutId: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  date: z.coerce.date().optional(),
});

const deleteWorkoutSchema = z.object({
  workoutId: z.string().uuid(),
});

// Types
type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;
type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>;
type DeleteWorkoutInput = z.infer<typeof deleteWorkoutSchema>;

// Actions
export async function createWorkoutAction(data: CreateWorkoutInput) {
  const parsed = createWorkoutSchema.safeParse(data);

  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten() };
  }

  const { userId } = await auth();

  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const workout = await createWorkout({
    ...parsed.data,
    userId,
  });

  revalidatePath("/workouts");

  return { success: true, data: workout };
}

export async function updateWorkoutAction(data: UpdateWorkoutInput) {
  const parsed = updateWorkoutSchema.safeParse(data);

  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten() };
  }

  const { userId } = await auth();

  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const { workoutId, ...updateData } = parsed.data;

  const workout = await updateWorkout(workoutId, userId, updateData);

  if (!workout) {
    return { success: false, error: "Workout not found" };
  }

  revalidatePath("/workouts");
  revalidatePath(`/workouts/${workoutId}`);

  return { success: true, data: workout };
}

export async function deleteWorkoutAction(data: DeleteWorkoutInput) {
  const parsed = deleteWorkoutSchema.safeParse(data);

  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten() };
  }

  const { userId } = await auth();

  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const deleted = await deleteWorkout(parsed.data.workoutId, userId);

  if (!deleted) {
    return { success: false, error: "Workout not found" };
  }

  revalidatePath("/workouts");

  return { success: true };
}
```

---

## Summary

| Requirement | Status |
|-------------|--------|
| Data mutations via Server Actions | **MANDATORY** |
| Server actions in colocated `actions.ts` files | **MANDATORY** |
| Typed parameters (no FormData) | **MANDATORY** |
| Zod validation for all inputs | **MANDATORY** |
| Database calls via `/data` helper functions | **MANDATORY** |
| Use Drizzle ORM | **MANDATORY** |
| No raw SQL | **MANDATORY** |
| User ownership verification on all mutations | **MANDATORY** |
| No `redirect()` in server actions (use client-side redirects) | **MANDATORY** |

**Failure to follow these guidelines will result in security vulnerabilities and architectural inconsistencies.**
