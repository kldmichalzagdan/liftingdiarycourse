"use server";

import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1, "Workout name is required").max(255, "Workout name is too long"),
  startedAt: z.coerce.date(),
});

type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>;

export async function createWorkoutAction(data: CreateWorkoutInput) {
  // 1. Validate input
  const parsed = createWorkoutSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.flatten().fieldErrors,
    };
  }

  // 2. Authenticate user
  const { userId } = await auth();

  if (!userId) {
    return {
      success: false,
      error: { general: ["Unauthorized"] },
    };
  }

  // 3. Call data layer helper function
  const workout = await createWorkout({
    name: parsed.data.name,
    startedAt: parsed.data.startedAt,
    userId,
  });

  // 4. Revalidate cache
  revalidatePath("/dashboard");

  // 5. Return success (redirect handled client-side)
  return {
    success: true,
    data: workout,
  };
}
