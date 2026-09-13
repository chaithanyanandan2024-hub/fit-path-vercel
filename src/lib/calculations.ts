import type { ActivityLevel, Gender, Goal, Profile } from "./types";
import { round } from "./units";

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very_active: 1.725,
};

export function calcBmi(weightKg: number, heightCm: number) {
  const meters = heightCm / 100;
  return round(weightKg / (meters * meters), 1);
}

export function bmiCategory(bmi: number) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy range";
  if (bmi < 30) return "Overweight";
  return "Obesity range";
}

export function calcBmr(weightKg: number, heightCm: number, age: number, gender: Gender) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "female") return round(base - 161);
  return round(base + 5);
}

export function calcMaintenance(profile: Profile) {
  const bmr = calcBmr(profile.weightKg, profile.heightCm, profile.age, profile.gender);
  return round(bmr * ACTIVITY_MULTIPLIER[profile.activityLevel]);
}

export function calorieDelta(goal: Goal) {
  return goal === "bulking" ? 325 : -400;
}

export function calcMacros(weightKg: number, calorieTarget: number, goal: Goal) {
  const proteinPerKg = goal === "cutting" ? 2.2 : 2.0;
  const fatPerKg = goal === "cutting" ? 0.8 : 0.9;
  const proteinG = round(weightKg * proteinPerKg);
  const fatG = round(weightKg * fatPerKg);
  const remaining = calorieTarget - proteinG * 4 - fatG * 9;
  const carbsG = Math.max(round(remaining / 4), 80);
  return { proteinG, carbsG, fatG };
}

export function weeklyWeightTarget(goal: Goal) {
  return goal === "bulking"
    ? "0.25–0.5 kg (0.5–1 lb) of lean gain per week"
    : "0.4–0.8 kg (0.8–1.8 lb) of fat loss per week";
}

export function weeklyCardioBurn(profile: Profile) {
  if (profile.goal !== "cutting") return undefined;
  const base = 1200 + profile.workoutDays * 80;
  return round(base);
}
