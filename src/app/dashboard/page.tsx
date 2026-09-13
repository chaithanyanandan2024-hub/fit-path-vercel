"use client";

import Link from "next/link";
import { useState } from "react";
import { Flame, Salad, Dumbbell, Lightbulb } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { Card, EmptyState, Skeleton, Stat } from "@/components/ui";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import type { MealItem, MealPlan } from "@/lib/types";

const tabs = [
  { id: "overview", label: "Overview", icon: Flame },
  { id: "nutrition", label: "Nutrition", icon: Salad },
  { id: "training", label: "Training", icon: Dumbbell },
  { id: "tips", label: "Tips", icon: Lightbulb },
] as const;

function MealGroup({ title, items }: { title: string; items: MealItem[] }) {
  const total = items.reduce((sum, item) => sum + item.calories, 0);
  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-accent">{total} kcal</p>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.name} className="flex justify-between gap-3 border-b border-line/70 pb-2 last:border-0">
            <span>
              <span className="block font-medium">{item.name}</span>
              <span className="text-muted">{item.portion}</span>
              {item.notes ? <span className="block text-xs text-muted">{item.notes}</span> : null}
            </span>
            <span className="shrink-0 text-muted">{item.calories} kcal</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function MacroBar({ label, grams, color }: { label: string; grams: number; color: string }) {
  const max = 400;
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted">{grams} g</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full" style={{ width: `${Math.min((grams / max) * 100, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { ready, email, profile, plan, generating } = useApp();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("overview");

  if (!ready || !email || generating) {
    return (
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-10 md:grid-cols-3">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-64 md:col-span-3" />
      </div>
    );
  }

  if (!profile || !plan) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="No plan yet"
          body="Complete your profile so FitPath can generate a sample nutrition and training plan."
          action={
            <Link href="/profile" className="inline-flex h-11 items-center rounded-full bg-accent px-5 font-semibold text-background">
              Enter details
            </Link>
          }
        />
      </div>
    );
  }

  const bulk = profile.goal === "bulking";
  const meals = plan.meals as MealPlan;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-muted">
            {bulk ? "Bulking plan" : "Cutting plan"} · {plan.source === "sample" ? "sample generator" : "api"}
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Hello, {profile.name}</h1>
          <p className="mt-1 text-muted">Follow for {plan.durationWeeks}. Recalculate anytime from Profile.</p>
        </div>
        <Link href="/profile" className="rounded-full border border-line px-4 py-2 text-sm hover:bg-card">
          Edit details
        </Link>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
                tab === item.id ? "bg-accent text-background" : "border border-line text-muted"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="BMI" value={plan.bmi.toFixed(1)} hint={plan.bmiCategory} />
          <Stat label="Maintenance" value={`${plan.maintenanceCalories} kcal`} hint="Estimated TDEE" />
          <Stat
            label="Daily target"
            value={`${plan.calorieTarget} kcal`}
            hint={bulk ? `${plan.calorieDelta} surplus (about 250–400)` : `${plan.calorieDelta} deficit (about 300–500)`}
            accent
          />
          <Stat label="Plan length" value={plan.durationWeeks} hint={plan.weeklyProgressTarget} />
          <div className="sm:col-span-2 lg:col-span-4">
            <Card>
              <h2 className="font-semibold">Macros</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <MacroBar label="Protein" grams={plan.macros.proteinG} color="#c6f135" />
                <MacroBar label="Carbohydrates" grams={plan.macros.carbsG} color="#ff7a3d" />
                <MacroBar label="Fat" grams={plan.macros.fatG} color="#8ab4ff" />
              </div>
            </Card>
          </div>
          {!bulk && plan.weeklyCardioBurn ? (
            <Card className="sm:col-span-2 lg:col-span-4">
              <h2 className="font-semibold">Weekly cardio burn estimate</h2>
              <p className="mt-2 text-2xl text-accent-2">{plan.weeklyCardioBurn} kcal / week</p>
              <p className="mt-2 text-sm text-muted">
                Diet is still the main driver of fat loss. Treat cardio as support — walking and Zone 2 — not punishment.
              </p>
            </Card>
          ) : null}
        </div>
      ) : null}

      {tab === "nutrition" ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <MealGroup title="Breakfast" items={meals.breakfast} />
          <MealGroup title="Lunch" items={meals.lunch} />
          <MealGroup title="Dinner" items={meals.dinner} />
          <MealGroup title="Snacks" items={meals.snacks} />
          <MealGroup
            title={bulk ? "Pre / post-workout" : "Pre / post-workout & lower-calorie swaps"}
            items={meals.workoutFuel}
          />
          {!bulk ? (
            <Card>
              <h3 className="font-semibold">Low-calorie alternatives</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
                <li>Swap rice for extra greens or cauliflower rice at dinner.</li>
                <li>Use zero-cal drinks instead of juice or soda.</li>
                <li>Choose Greek yogurt or berries over dessert most nights.</li>
                <li>Keep oils measured — a teaspoon still adds flavor.</li>
              </ul>
            </Card>
          ) : null}
        </div>
      ) : null}

      {tab === "training" ? (
        <div className="mt-6 space-y-4">
          {plan.workouts.map((day) => (
            <Card key={day.day}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold">{day.day}</h3>
                <p className="text-sm text-muted">
                  {day.focus} · ~{day.estimatedMinutes} min
                </p>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="text-muted">
                    <tr>
                      <th className="pb-2 font-medium">Exercise</th>
                      <th className="pb-2 font-medium">Sets</th>
                      <th className="pb-2 font-medium">Reps / duration</th>
                      <th className="pb-2 font-medium">Rest</th>
                      <th className="pb-2 font-medium">Est. burn</th>
                    </tr>
                  </thead>
                  <tbody>
                    {day.exercises.map((ex) => (
                      <tr key={ex.name} className="border-t border-line/80">
                        <td className="py-2">
                          {ex.name}
                          {ex.notes ? <span className="block text-xs text-muted">{ex.notes}</span> : null}
                        </td>
                        <td>{ex.sets}</td>
                        <td>{ex.duration ?? ex.reps}</td>
                        <td>{ex.rest}</td>
                        <td>{ex.estimatedBurn ? `${ex.estimatedBurn} kcal` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
          <Card>
            <h3 className="font-semibold">Progression</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
              {plan.progression.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      {tab === "tips" ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Card className="md:col-span-2">
            <h2 className="text-lg font-semibold">{bulk ? "Bulking tips" : "Cutting tips"}</h2>
            <ul className="mt-4 space-y-3">
              {plan.tips.map((tip) => (
                <li key={tip} className="rounded-xl border border-line px-4 py-3 text-sm">
                  {tip}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      <div className="mt-8">
        <HealthDisclaimer />
      </div>
    </div>
  );
}
