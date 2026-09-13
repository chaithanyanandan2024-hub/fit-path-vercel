"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";
import type { ActivityLevel, DietPreference, Experience, Gender, Goal, HeightUnit, Profile, WeightUnit, WorkoutDays } from "@/lib/types";
import { cmToFtIn, ftInToCm, kgToLbs, lbsToKg } from "@/lib/units";
import { FieldError } from "@/components/ui";
import { HealthDisclaimer } from "@/components/health-disclaimer";

const inputClass =
  "mt-1 w-full rounded-xl border border-line bg-background px-3 py-2.5 outline-none focus:border-accent";

export default function ProfilePage() {
  const { ready, email, profile, saveProfileAndPlan, generating } = useApp();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [heightUnit, setHeightUnit] = useState<HeightUnit>(profile?.heightUnit ?? "cm");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(profile?.weightUnit ?? "kg");
  const [form, setForm] = useState({
    name: profile?.name ?? "",
    gender: (profile?.gender ?? "") as Gender | "",
    age: profile?.age?.toString() ?? "",
    heightCm: profile?.heightCm?.toString() ?? "",
    feet: profile ? String(cmToFtIn(profile.heightCm).feet) : "",
    inches: profile ? String(cmToFtIn(profile.heightCm).inches) : "",
    weight: profile ? String(profile.weightUnit === "lbs" ? kgToLbs(profile.weightKg) : profile.weightKg) : "",
    activityLevel: (profile?.activityLevel ?? "") as ActivityLevel | "",
    experience: (profile?.experience ?? "") as Experience | "",
    goal: (profile?.goal ?? "") as Goal | "",
    workoutDays: (profile?.workoutDays?.toString() ?? "") as string,
    dietPreference: (profile?.dietPreference ?? "") as DietPreference | "",
    allergies: profile?.allergies ?? "",
  });

  useEffect(() => {
    if (!profile) return;
    const ft = cmToFtIn(profile.heightCm);
    setHeightUnit(profile.heightUnit);
    setWeightUnit(profile.weightUnit);
    setForm({
      name: profile.name,
      gender: profile.gender,
      age: String(profile.age),
      heightCm: String(profile.heightCm),
      feet: String(ft.feet),
      inches: String(ft.inches),
      weight: String(profile.weightUnit === "lbs" ? kgToLbs(profile.weightKg) : profile.weightKg),
      activityLevel: profile.activityLevel,
      experience: profile.experience,
      goal: profile.goal,
      workoutDays: String(profile.workoutDays),
      dietPreference: profile.dietPreference,
      allergies: profile.allergies,
    });
  }, [profile]);

  if (!ready || !email) {
    return <div className="p-10 text-muted">Loading your profile…</div>;
  }

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!form.gender) next.gender = "Select a gender option.";
    const age = Number(form.age);
    if (!age || age < 13 || age > 80) next.age = "Age must be between 13 and 80.";

    let heightCm = Number(form.heightCm);
    if (heightUnit === "ft") {
      const feet = Number(form.feet);
      const inches = Number(form.inches);
      if (!feet || feet < 3 || feet > 8 || Number.isNaN(inches) || inches < 0 || inches > 11) {
        next.height = "Enter height between 3 and 8 feet.";
      } else {
        heightCm = ftInToCm(feet, inches);
      }
    } else if (!heightCm || heightCm < 120 || heightCm > 230) {
      next.height = "Height should be between 120 and 230 cm.";
    }

    const weightRaw = Number(form.weight);
    let weightKg = weightRaw;
    if (!weightRaw) next.weight = "Enter your current weight.";
    else if (weightUnit === "lbs") {
      if (weightRaw < 70 || weightRaw > 440) next.weight = "Weight should be between 70 and 440 lbs.";
      else weightKg = lbsToKg(weightRaw);
    } else if (weightRaw < 35 || weightRaw > 200) {
      next.weight = "Weight should be between 35 and 200 kg.";
    }

    if (!form.activityLevel) next.activityLevel = "Choose your activity level.";
    if (!form.experience) next.experience = "Choose your experience level.";
    if (!form.goal) next.goal = "Select bulking or cutting.";
    if (!["3", "4", "5", "6"].includes(form.workoutDays)) next.workoutDays = "Pick 3, 4, 5, or 6 training days.";
    if (!form.dietPreference) next.dietPreference = "Choose a dietary preference.";

    setErrors(next);
    if (Object.keys(next).length) return;

    const payload: Profile = {
      name: form.name.trim(),
      gender: form.gender as Gender,
      age,
      heightCm,
      weightKg,
      heightUnit,
      weightUnit,
      activityLevel: form.activityLevel as ActivityLevel,
      experience: form.experience as Experience,
      goal: form.goal as Goal,
      workoutDays: Number(form.workoutDays) as WorkoutDays,
      dietPreference: form.dietPreference as DietPreference,
      allergies: form.allergies.trim(),
    };
    await saveProfileAndPlan(payload);
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm uppercase tracking-[0.2em] text-muted">Details</p>
      <h1 className="mt-2 text-3xl font-semibold">Tell us about you</h1>
      <p className="mt-2 text-muted">We’ll use this to generate a sample bulk or cut plan you can refine later.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-3xl border border-line bg-card p-6" noValidate>
        <div>
          <label htmlFor="name" className="text-sm font-medium">
            Name
          </label>
          <input id="name" className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)} />
          <FieldError message={errors.name} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gender" className="text-sm font-medium">
              Gender
            </label>
            <select id="gender" className={inputClass} value={form.gender} onChange={(e) => set("gender", e.target.value as Gender | "")}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other / prefer not to say</option>
            </select>
            <FieldError message={errors.gender} />
          </div>
          <div>
            <label htmlFor="age" className="text-sm font-medium">
              Age
            </label>
            <input id="age" inputMode="numeric" className={inputClass} value={form.age} onChange={(e) => set("age", e.target.value)} />
            <FieldError message={errors.age} />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium" htmlFor="height">
              Height
            </label>
            <div className="flex rounded-full border border-line text-xs">
              {(["cm", "ft"] as HeightUnit[]).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setHeightUnit(unit)}
                  className={`px-3 py-1 ${heightUnit === unit ? "rounded-full bg-accent text-background" : "text-muted"}`}
                >
                  {unit === "cm" ? "cm" : "ft/in"}
                </button>
              ))}
            </div>
          </div>
          {heightUnit === "cm" ? (
            <input id="height" className={inputClass} inputMode="decimal" value={form.heightCm} onChange={(e) => set("heightCm", e.target.value)} placeholder="175" />
          ) : (
            <div className="mt-1 grid grid-cols-2 gap-3">
              <input className={inputClass} inputMode="numeric" value={form.feet} onChange={(e) => set("feet", e.target.value)} placeholder="ft" />
              <input className={inputClass} inputMode="numeric" value={form.inches} onChange={(e) => set("inches", e.target.value)} placeholder="in" />
            </div>
          )}
          <FieldError message={errors.height} />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium" htmlFor="weight">
              Current weight
            </label>
            <div className="flex rounded-full border border-line text-xs">
              {(["kg", "lbs"] as WeightUnit[]).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setWeightUnit(unit)}
                  className={`px-3 py-1 ${weightUnit === unit ? "rounded-full bg-accent text-background" : "text-muted"}`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
          <input id="weight" className={inputClass} inputMode="decimal" value={form.weight} onChange={(e) => set("weight", e.target.value)} />
          <FieldError message={errors.weight} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="activity" className="text-sm font-medium">
              Activity level
            </label>
            <select id="activity" className={inputClass} value={form.activityLevel} onChange={(e) => set("activityLevel", e.target.value as ActivityLevel | "")}>
              <option value="">Select</option>
              <option value="sedentary">Sedentary</option>
              <option value="light">Light</option>
              <option value="moderate">Moderate</option>
              <option value="very_active">Very active</option>
            </select>
            <FieldError message={errors.activityLevel} />
          </div>
          <div>
            <label htmlFor="experience" className="text-sm font-medium">
              Fitness experience
            </label>
            <select id="experience" className={inputClass} value={form.experience} onChange={(e) => set("experience", e.target.value as Experience | "")}>
              <option value="">Select</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <FieldError message={errors.experience} />
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-medium">Goal</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {([
              ["bulking", "Bulking"],
              ["cutting", "Cutting"],
            ] as const).map(([value, label]) => (
              <label
                key={value}
                className={`cursor-pointer rounded-2xl border px-4 py-3 text-center ${
                  form.goal === value ? "border-accent bg-accent/10 text-accent" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name="goal"
                  value={value}
                  className="sr-only"
                  checked={form.goal === value}
                  onChange={() => set("goal", value)}
                />
                {label}
              </label>
            ))}
          </div>
          <FieldError message={errors.goal} />
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium">Preferred workout days per week</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {["3", "4", "5", "6"].map((day) => (
              <label
                key={day}
                className={`cursor-pointer rounded-xl border py-2 text-center ${
                  form.workoutDays === day ? "border-accent bg-accent/10 text-accent" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name="days"
                  className="sr-only"
                  checked={form.workoutDays === day}
                  onChange={() => set("workoutDays", day)}
                />
                {day}
              </label>
            ))}
          </div>
          <FieldError message={errors.workoutDays} />
        </fieldset>

        <div>
          <label htmlFor="diet" className="text-sm font-medium">
            Dietary preference
          </label>
          <select id="diet" className={inputClass} value={form.dietPreference} onChange={(e) => set("dietPreference", e.target.value as DietPreference | "")}>
            <option value="">Select</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="non_vegetarian">Non-vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="no_preference">No preference</option>
          </select>
          <FieldError message={errors.dietPreference} />
        </div>

        <div>
          <label htmlFor="allergies" className="text-sm font-medium">
            Allergies or foods to avoid
          </label>
          <textarea
            id="allergies"
            rows={3}
            className={inputClass}
            placeholder="e.g. peanuts, dairy, shellfish"
            value={form.allergies}
            onChange={(e) => set("allergies", e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={generating}
          className="h-12 w-full rounded-full bg-accent font-semibold text-background disabled:opacity-60"
        >
          {generating ? "Building your plan…" : profile ? "Update plan" : "Generate my plan"}
        </button>
      </form>
      <div className="mt-6">
        <HealthDisclaimer compact />
      </div>
    </div>
  );
}
