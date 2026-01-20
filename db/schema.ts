import {
  pgTable,
  serial,
  varchar,
  timestamp,
  integer,
  decimal,
  boolean,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Workouts table
export const workouts = pgTable(
  'workouts',
  {
    id: serial('id').primaryKey(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }),
  },
  (table) => ({
    userIdIdx: index('workouts_user_id_idx').on(table.userId),
    userIdStartedAtIdx: index('workouts_user_id_started_at_idx').on(
      table.userId,
      table.startedAt
    ),
  })
);

// Exercises table
export const exercises = pgTable(
  'exercises',
  {
    id: serial('id').primaryKey(),
    workoutId: integer('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseName: varchar('exercise_name', { length: 255 }).notNull(),
    order: integer('order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }),
  },
  (table) => ({
    workoutIdIdx: index('exercises_workout_id_idx').on(table.workoutId),
    workoutIdOrderIdx: index('exercises_workout_id_order_idx').on(
      table.workoutId,
      table.order
    ),
  })
);

// Sets table
export const sets = pgTable(
  'sets',
  {
    id: serial('id').primaryKey(),
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    setNumber: integer('set_number').notNull(),
    reps: integer('reps').notNull(),
    weight: decimal('weight', { precision: 10, scale: 2 }),
    completed: boolean('completed').default(true).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    exerciseIdIdx: index('sets_exercise_id_idx').on(table.exerciseId),
    exerciseIdSetNumberIdx: index('sets_exercise_id_set_number_idx').on(
      table.exerciseId,
      table.setNumber
    ),
  })
);

// Relations (for Drizzle relational queries)
export const workoutsRelations = relations(workouts, ({ many }) => ({
  exercises: many(exercises),
}));

export const exercisesRelations = relations(exercises, ({ one, many }) => ({
  workout: one(workouts, {
    fields: [exercises.workoutId],
    references: [workouts.id],
  }),
  sets: many(sets),
}));

export const setsRelations = relations(sets, ({ one }) => ({
  exercise: one(exercises, {
    fields: [sets.exerciseId],
    references: [exercises.id],
  }),
}));

// Type exports for use in application code
export type Workout = typeof workouts.$inferSelect;
export type NewWorkout = typeof workouts.$inferInsert;

export type Exercise = typeof exercises.$inferSelect;
export type NewExercise = typeof exercises.$inferInsert;

export type Set = typeof sets.$inferSelect;
export type NewSet = typeof sets.$inferInsert;
