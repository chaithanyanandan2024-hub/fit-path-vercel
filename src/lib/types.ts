export type Gender = "male" | "female" | "other";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "very_active";
export type Experience = "beginner" | "intermediate" | "advanced";
export type Goal = "bulking" | "cutting";
export type WorkoutDays = 3 | 4 | 5 | 6;
export type DietPreference = "vegetarian" | "non_vegetarian" | "vegan" | "no_preference";
export type HeightUnit = "cm" | "ft";
export type WeightUnit = "kg" | "lbs";

export interface UserAccount {
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Profile {
  name: string;
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  activityLevel: ActivityLevel;
  experience: Experience;
  goal: Goal;
  workoutDays: WorkoutDays;
  dietPreference: DietPreference;
  allergies: string;
}

export interface MacroTargets {
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface MealItem {
  name: string;
  portion: string;
  calories: number;
  notes?: string;
}

export interface MealPlan {
  breakfast: MealItem[];
  lunch: MealItem[];
  dinner: MealItem[];
  snacks: MealItem[];
  workoutFuel: MealItem[];
}

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  duration?: string;
  estimatedBurn?: number;
  notes?: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  estimatedMinutes: number;
  exercises: Exercise[];
}

export interface FitnessPlan {
  generatedAt: string;
  source: "sample" | "api";
  bmi: number;
  bmiCategory: string;
  maintenanceCalories: number;
  calorieTarget: number;
  calorieDelta: number;
  macros: MacroTargets;
  durationWeeks: string;
  weeklyProgressTarget: string;
  weeklyCardioBurn?: number;
  meals: MealPlan;
  workouts: WorkoutDay[];
  tips: string[];
  progression: string[];
}

export interface WeightLog {
  date: string;
  weightKg: number;
}

export interface DailyCheck {
  date: string;
  workout: boolean;
  water: boolean;
  meals: boolean;
}

export interface ProgressState {
  weightLogs: WeightLog[];
  dailyChecks: DailyCheck[];
}

export interface AppSnapshot {
  sessionEmail: string | null;
  profile: Profile | null;
  plan: FitnessPlan | null;
  progress: ProgressState;
}
