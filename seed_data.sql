-- ============================================
-- Lifting Diary Course - Example Data
-- User ID: user_38WMhOWr3hfXtMbH9fOWkFigDcr
-- ============================================

-- Insert 3 workouts (2 completed, 1 in progress)
INSERT INTO workouts (user_id, name, started_at, completed_at) VALUES
('user_38WMhOWr3hfXtMbH9fOWkFigDcr', 'Push Day - Chest & Triceps', '2026-01-18 09:00:00+00', '2026-01-18 10:30:00+00'),
('user_38WMhOWr3hfXtMbH9fOWkFigDcr', 'Leg Day', '2026-01-19 14:00:00+00', '2026-01-19 15:45:00+00'),
('user_38WMhOWr3hfXtMbH9fOWkFigDcr', 'Pull Day - Back & Biceps', '2026-01-20 10:00:00+00', NULL);

-- Insert exercises for Workout 1 (Push Day - Chest & Triceps)
INSERT INTO exercises (workout_id, exercise_name, "order") VALUES
(1, 'Bench Press', 1),
(1, 'Incline Dumbbell Press', 2),
(1, 'Tricep Dips', 3),
(1, 'Overhead Tricep Extension', 4);

-- Insert exercises for Workout 2 (Leg Day)
INSERT INTO exercises (workout_id, exercise_name, "order") VALUES
(2, 'Barbell Squat', 1),
(2, 'Romanian Deadlift', 2),
(2, 'Leg Press', 3),
(2, 'Calf Raises', 4);

-- Insert exercises for Workout 3 (Pull Day - Back & Biceps - In Progress)
INSERT INTO exercises (workout_id, exercise_name, "order") VALUES
(3, 'Deadlift', 1),
(3, 'Pull-ups', 2),
(3, 'Barbell Rows', 3);

-- Insert sets for Exercise 1: Bench Press (4 sets with progressive overload)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(1, 1, 12, 135, true),
(1, 2, 10, 155, true),
(1, 3, 8, 175, true),
(1, 4, 6, 185, true);

-- Insert sets for Exercise 2: Incline Dumbbell Press (3 sets)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(2, 1, 12, 50, true),
(2, 2, 10, 55, true),
(2, 3, 8, 60, true);

-- Insert sets for Exercise 3: Tricep Dips (3 sets - bodyweight, weight is NULL)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(3, 1, 15, NULL, true),
(3, 2, 12, NULL, true),
(3, 3, 10, NULL, true);

-- Insert sets for Exercise 4: Overhead Tricep Extension (3 sets)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(4, 1, 12, 45, true),
(4, 2, 10, 50, true),
(4, 3, 8, 50, true);

-- Insert sets for Exercise 5: Barbell Squat (4 sets with progressive overload)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(5, 1, 10, 185, true),
(5, 2, 8, 225, true),
(5, 3, 6, 255, true),
(5, 4, 5, 275, true);

-- Insert sets for Exercise 6: Romanian Deadlift (3 sets)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(6, 1, 10, 135, true),
(6, 2, 10, 155, true),
(6, 3, 8, 175, true);

-- Insert sets for Exercise 7: Leg Press (3 sets)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(7, 1, 15, 270, true),
(7, 2, 12, 315, true),
(7, 3, 10, 360, true);

-- Insert sets for Exercise 8: Calf Raises (3 sets)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(8, 1, 20, 135, true),
(8, 2, 18, 135, true),
(8, 3, 15, 135, true);

-- Insert sets for Exercise 9: Deadlift (3 sets - completed)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(9, 1, 8, 225, true),
(9, 2, 6, 275, true),
(9, 3, 4, 315, true);

-- Insert sets for Exercise 10: Pull-ups (3 sets - bodyweight, last set incomplete)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(10, 1, 12, NULL, true),
(10, 2, 10, NULL, true),
(10, 3, 8, NULL, false);

-- Insert sets for Exercise 11: Barbell Rows (1 set - workout in progress)
INSERT INTO sets (exercise_id, set_number, reps, weight, completed) VALUES
(11, 1, 10, 135, true);

-- ============================================
-- Summary:
-- - 3 workouts
-- - 11 exercises
-- - 41 sets
-- ============================================
