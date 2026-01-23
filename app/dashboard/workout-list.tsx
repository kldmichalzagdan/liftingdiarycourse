"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { CalendarIcon, Dumbbell } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { WorkoutWithExercises } from "@/data/workouts";

type WorkoutListProps = {
  workouts: WorkoutWithExercises[];
  selectedDate: Date;
};

export function WorkoutList({ workouts, selectedDate }: WorkoutListProps) {
  const router = useRouter();

  const handleDateChange = (newDate: Date | undefined) => {
    if (!newDate) return;
    const dateString = format(newDate, "yyyy-MM-dd");
    router.push(`/dashboard?date=${dateString}`);
  };

  return (
    <>
      <div className="mb-6">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-[280px] justify-start text-left font-normal",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, "do MMM yyyy") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateChange}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">
          Workouts for {format(selectedDate, "do MMM yyyy")}
        </h2>

        {workouts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-center">
                No workouts logged for this date.
              </p>
              <Button className="mt-4">Log a Workout</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {workouts.map((workout) => (
              <Card key={workout.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Dumbbell className="h-5 w-5" />
                    {workout.name}
                  </CardTitle>
                  <CardDescription>
                    {workout.exercises.length} exercise
                    {workout.exercises.length === 1 ? "" : "s"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {workout.exercises.map((exercise) => {
                      const totalSets = exercise.sets.length;
                      const avgReps =
                        totalSets > 0
                          ? Math.round(
                              exercise.sets.reduce((acc, s) => acc + s.reps, 0) /
                                totalSets
                            )
                          : 0;
                      const maxWeight =
                        totalSets > 0
                          ? Math.max(
                              ...exercise.sets.map((s) =>
                                s.weight ? Number.parseFloat(s.weight) : 0
                              )
                            )
                          : 0;

                      const setsLabel = totalSets === 1 ? "set" : "sets";
                      const displayText =
                        maxWeight > 0
                          ? `${totalSets} sets × ${avgReps} reps @ ${maxWeight} lbs`
                          : `${totalSets} ${setsLabel}`;

                      return (
                        <div
                          key={exercise.id}
                          className="flex items-center justify-between py-2 border-b last:border-0"
                        >
                          <span className="font-medium">
                            {exercise.exerciseName}
                          </span>
                          <span className="text-muted-foreground text-sm">
                            {displayText}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
