# Data Fetching Guidelines

> ⚠️ **CRITICAL**: These guidelines are mandatory and must be followed without exception.

## Server Components Only

**ALL data fetching within this application MUST be done via Server Components.**

### ❌ DO NOT fetch data via:
- Route Handlers (`/api/*`)
- Client Components (`"use client"`)
- `useEffect` hooks
- External API calls from the client
- Any other method

### ✅ DO fetch data via:
- Server Components (the default in Next.js App Router)

```tsx
// ✅ CORRECT: Fetching data in a Server Component
export default async function DashboardPage() {
  const workouts = await getWorkoutsForUser();
  
  return (
    <div>
      {workouts.map(workout => (
        <WorkoutCard key={workout.id} workout={workout} />
      ))}
    </div>
  );
}
```

```tsx
// ❌ WRONG: Fetching data in a Client Component
"use client"

export default function DashboardPage() {
  const [workouts, setWorkouts] = useState([]);
  
  useEffect(() => {
    fetch('/api/workouts').then(res => res.json()).then(setWorkouts);
  }, []);
  
  // ...
}
```

---

## Database Queries via Helper Functions

**All database queries MUST be done via helper functions within the `/data` directory.**

### Requirements:

1. **Create helper functions in `/data`** - Every database operation must have a dedicated helper function
2. **Use Drizzle ORM** - All queries must use Drizzle ORM
3. **DO NOT USE RAW SQL** - Raw SQL queries are strictly prohibited

```tsx
// ✅ CORRECT: Helper function in /data directory using Drizzle ORM
// /data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getWorkoutsForUser(userId: string) {
  return await db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId));
}
```

```tsx
// ❌ WRONG: Raw SQL query
const result = await db.execute(
  sql`SELECT * FROM workouts WHERE user_id = ${userId}`
);
```

```tsx
// ❌ WRONG: Database query directly in component
export default async function Page() {
  const workouts = await db.select().from(workouts); // NO!
}
```

---

## User Data Isolation

> 🔒 **SECURITY CRITICAL**: A logged-in user can ONLY access their own data. They MUST NOT be able to access any other user's data.

### Mandatory Requirements:

1. **Every database query MUST filter by the authenticated user's ID**
2. **Never trust user-provided IDs without verification**
3. **Always verify ownership before returning or modifying data**

```tsx
// ✅ CORRECT: Always filter by authenticated user
export async function getWorkoutById(workoutId: string, userId: string) {
  const workout = await db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include user filter
      )
    );
  
  return workout[0] ?? null;
}
```

```tsx
// ❌ WRONG: No user verification - SECURITY VULNERABILITY
export async function getWorkoutById(workoutId: string) {
  const workout = await db
    .select()
    .from(workouts)
    .where(eq(workouts.id, workoutId)); // Missing userId check!
  
  return workout[0];
}
```

### Data Access Checklist:

- [ ] Is the query filtered by the authenticated user's ID?
- [ ] Are all related records also filtered by user ownership?
- [ ] Is the user ID coming from the authenticated session (not from request params)?
- [ ] Have you verified the user cannot access other users' data?

---

## Summary

| Requirement | Status |
|-------------|--------|
| Data fetching via Server Components | **MANDATORY** |
| Database queries in `/data` helper functions | **MANDATORY** |
| Use Drizzle ORM | **MANDATORY** |
| No raw SQL | **MANDATORY** |
| Filter all queries by authenticated user ID | **MANDATORY** |

**Failure to follow these guidelines will result in security vulnerabilities and architectural inconsistencies.**
