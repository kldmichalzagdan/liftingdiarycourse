import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and, gte, lt } from "drizzle-orm";

export type WorkoutWithExercises = {
  id: number;
  name: string;
  startedAt: Date | null;
  completedAt: Date | null;
  exercises: {
    id: number;
    exerciseName: string;
    order: number;
    sets: {
      id: number;
      setNumber: number;
      reps: number;
      weight: string | null;
      completed: boolean;
    }[];
  }[];
};

export async function getWorkoutsForUserByDate(
  userId: string,
  date: Date
): Promise<WorkoutWithExercises[]> {
  // Get start and end of the given date
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  // Fetch workouts with exercises and sets using Drizzle relational queries
  const result = await db.query.workouts.findMany({
    where: and(
      eq(workouts.userId, userId),
      gte(workouts.startedAt, startOfDay),
      lt(workouts.startedAt, endOfDay)
    ),
    with: {
      exercises: {
        orderBy: (exercises, { asc }) => [asc(exercises.order)],
        with: {
          sets: {
            orderBy: (sets, { asc }) => [asc(sets.setNumber)],
          },
        },
      },
    },
    orderBy: (workouts, { desc }) => [desc(workouts.startedAt)],
  });

  return result;
}

export async function getWorkoutsForUser(
  userId: string
): Promise<WorkoutWithExercises[]> {
  const result = await db.query.workouts.findMany({
    where: eq(workouts.userId, userId),
    with: {
      exercises: {
        orderBy: (exercises, { asc }) => [asc(exercises.order)],
        with: {
          sets: {
            orderBy: (sets, { asc }) => [asc(sets.setNumber)],
          },
        },
      },
    },
    orderBy: (workouts, { desc }) => [desc(workouts.startedAt)],
  });

  return result;
}

interface CreateWorkoutData {
  name: string;
  startedAt: Date;
  userId: string;
}

export async function createWorkout(data: CreateWorkoutData) {
  const [workout] = await db
    .insert(workouts)
    .values({
      name: data.name,
      userId: data.userId,
      startedAt: data.startedAt,
    })
    .returning();

  return workout;
}
