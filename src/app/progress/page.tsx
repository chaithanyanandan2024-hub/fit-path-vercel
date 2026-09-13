"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useApp, useTodayCheck } from "@/lib/app-context";
import { Card, EmptyState, FieldError, Stat } from "@/components/ui";
import { WeightChart } from "@/components/weight-chart";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import { kgToLbs } from "@/lib/units";

function motivation(deltaKg: number | null, completion: number, goal: "bulking" | "cutting" | undefined) {
  if (deltaKg === null) return "Log this week’s weigh-in. Consistency beats perfection.";
  if (goal === "bulking" && deltaKg > 0) return "Nice upward trend — keep the surplus modest and the lifts progressive.";
  if (goal === "cutting" && deltaKg < 0) return "The scale is drifting down. Protect protein, sleep, and your compounds.";
  if (completion >= 70) return "Habits are stacking. That streak is doing more than any single workout.";
  if (goal === "bulking" && deltaKg <= 0) return "Weight is flat. Add 150–200 kcal and keep training hard.";
  if (goal === "cutting" && deltaKg >= 0) return "Patience. Recheck portions and steps before slashing calories further.";
  return "Show up, tick the boxes, and let the weekly average tell the story.";
}

export default function ProgressPage() {
  const { ready, email, profile, plan, progress, addWeightLog, toggleCheck } = useApp();
  const [weight, setWeight] = useState("");
  const [error, setError] = useState("");
  const today = useTodayCheck(progress.dailyChecks);
  const unit = profile?.weightUnit ?? "kg";

  const lastSeven = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - 6);
    const key = start.toISOString().slice(0, 10);
    return progress.dailyChecks.filter((c) => c.date >= key);
  }, [progress.dailyChecks]);

  const completion = useMemo(() => {
    if (!lastSeven.length) return 0;
    const possible = lastSeven.length * 3;
    const done = lastSeven.reduce((sum, day) => sum + Number(day.workout) + Number(day.water) + Number(day.meals), 0);
    return Math.round((done / possible) * 100);
  }, [lastSeven]);

  const workoutPct = useMemo(() => {
    if (!lastSeven.length) return 0;
    return Math.round((lastSeven.filter((d) => d.workout).length / lastSeven.length) * 100);
  }, [lastSeven]);

  const deltaKg = useMemo(() => {
    if (progress.weightLogs.length < 2) return null;
    const logs = [...progress.weightLogs].sort((a, b) => a.date.localeCompare(b.date));
    return Math.round((logs[logs.length - 1].weightKg - logs[0].weightKg) * 10) / 10;
  }, [progress.weightLogs]);

  if (!ready || !email) return <div className="p-10 text-muted">Loading tracker…</div>;

  if (!profile || !plan) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Nothing to track yet"
          body="Generate a plan first, then log weekly weight and daily habits here."
          action={
            <Link href="/profile" className="inline-flex h-11 items-center rounded-full bg-accent px-5 font-semibold text-background">
              Create a plan
            </Link>
          }
        />
      </div>
    );
  }

  function onLog(event: FormEvent) {
    event.preventDefault();
    const raw = Number(weight);
    if (!raw) {
      setError("Enter a weight to log.");
      return;
    }
    const kg = unit === "lbs" ? raw / 2.20462 : raw;
    if (kg < 35 || kg > 250) {
      setError("That weight looks out of range. Double-check the number.");
      return;
    }
    setError("");
    addWeightLog(Math.round(kg * 10) / 10);
    setWeight("");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Progress tracker</h1>
      <p className="mt-1 text-muted">Weekly weigh-ins plus today’s habits. Use averages, not single days.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Stat label="Calorie goal" value={`${plan.calorieTarget} kcal`} hint={profile.goal === "bulking" ? "Surplus target" : "Deficit target"} accent />
        <Stat label="Workout completion" value={`${workoutPct}%`} hint="Last 7 logged days" />
        <Stat label="Habit score" value={`${completion}%`} hint="Workouts, water, meals" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="font-semibold">Weight trend</h2>
          <WeightChart points={progress.weightLogs} />
          <form onSubmit={onLog} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              inputMode="decimal"
              placeholder={`This week (${unit})`}
              className="flex-1 rounded-xl border border-line bg-background px-3 py-2.5 outline-none focus:border-accent"
              aria-label={`Weight in ${unit}`}
            />
            <button type="submit" className="h-11 rounded-full bg-accent px-5 font-semibold text-background">
              Log weight
            </button>
          </form>
          <FieldError message={error} />
          {progress.weightLogs.length ? (
            <p className="mt-3 text-xs text-muted">
              Latest:{" "}
              {unit === "lbs"
                ? `${kgToLbs(progress.weightLogs[progress.weightLogs.length - 1].weightKg)} lbs`
                : `${progress.weightLogs[progress.weightLogs.length - 1].weightKg} kg`}
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">No weigh-ins yet. Log your first week to start the chart.</p>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="font-semibold">Today’s checklist</h2>
          <div className="mt-4 space-y-3">
            {(
              [
                ["workout", "Completed today’s workout"],
                ["water", "Hit water intake"],
                ["meals", "Followed the meal plan"],
              ] as const
            ).map(([field, label]) => (
              <label key={field} className="flex items-center gap-3 rounded-xl border border-line px-3 py-3">
                <input
                  type="checkbox"
                  checked={today[field]}
                  onChange={() => toggleCheck(field)}
                  className="h-4 w-4 accent-[#c6f135]"
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
          <div className="mt-5">
            <div className="mb-1 flex justify-between text-xs text-muted">
              <span>Weekly habit bar</span>
              <span>{completion}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-line">
              <div className="h-full bg-accent" style={{ width: `${completion}%` }} />
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">Motivation</p>
        <p className="mt-2 text-lg">{motivation(deltaKg, completion, profile.goal)}</p>
      </Card>

      <div className="mt-6">
        <HealthDisclaimer compact />
      </div>
    </div>
  );
}
