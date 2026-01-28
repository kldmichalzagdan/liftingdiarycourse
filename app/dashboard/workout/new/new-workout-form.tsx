"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { createWorkoutAction } from "./actions";

// Helper to format date for input (YYYY-MM-DD)
function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function NewWorkoutForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [startedAt, setStartedAt] = useState<string>(formatDateForInput(new Date()));
  const [errors, setErrors] = useState<{ name?: string[]; startedAt?: string[]; general?: string[] }>({});

  // Parse the date string to display formatted date
  const displayDate = startedAt ? format(new Date(startedAt), 'do MMM yyyy') : '';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    startTransition(async () => {
      const result = await createWorkoutAction({
        name,
        startedAt: new Date(startedAt)
      });

      if (result.success) {
        // Handle redirect client-side after successful action
        router.push("/dashboard");
      } else if (result.error) {
        setErrors(result.error);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workout Details</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Workout Name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="Enter workout name (e.g., Upper Body, Leg Day)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
              className={errors.name ? "border-destructive" : ""}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="startedAt">Workout Date</Label>
            <Input
              id="startedAt"
              name="startedAt"
              type="date"
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
              disabled={isPending}
              className={errors.startedAt ? "border-destructive" : ""}
            />
            {displayDate && (
              <p className="text-sm text-muted-foreground">
                Selected: {displayDate}
              </p>
            )}
            {errors.startedAt && (
              <p className="text-sm text-destructive">{errors.startedAt[0]}</p>
            )}
          </div>

          {errors.general && (
            <div className="rounded-md bg-destructive/10 p-3">
              <p className="text-sm text-destructive">{errors.general[0]}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex gap-3">
          <Button
            type="submit"
            disabled={isPending}
          >
            {isPending ? "Creating..." : "Create Workout"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard")}
            disabled={isPending}
          >
            Cancel
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
