import {
  bmiCategory,
  calcBmi,
  calcMacros,
  calcMaintenance,
  calorieDelta,
  weeklyCardioBurn,
  weeklyWeightTarget,
} from "./calculations";
import type {
  DietPreference,
  Exercise,
  FitnessPlan,
  MealItem,
  MealPlan,
  Profile,
  WorkoutDay,
} from "./types";

function avoidAllergies(items: MealItem[], allergies: string) {
  if (!allergies.trim()) return items;
  const tokens = allergies
    .toLowerCase()
    .split(/[,;/]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  return items.filter((item) => !tokens.some((token) => item.name.toLowerCase().includes(token)));
}

function scaleCalories(items: MealItem[], target: number): MealItem[] {
  const total = items.reduce((sum, item) => sum + item.calories, 0) || 1;
  const factor = target / total;
  return items.map((item) => ({
    ...item,
    calories: Math.max(40, Math.round(item.calories * factor)),
  }));
}

function mealsForDiet(diet: DietPreference, goal: Profile["goal"]): MealPlan {
  const bulk = goal === "bulking";

  const vegan: MealPlan = {
    breakfast: [
      { name: "Tofu veggie scramble", portion: "200 g tofu + mixed veg", calories: bulk ? 420 : 280 },
      { name: "Oats with berries & peanut butter", portion: "80 g oats + 1 tbsp PB", calories: bulk ? 390 : 260 },
    ],
    lunch: [
      { name: "Lentil quinoa bowl", portion: "1.5 cups cooked lentils + quinoa", calories: bulk ? 620 : 430 },
      { name: "Chickpea salad wrap", portion: "2 whole-grain wraps", calories: bulk ? 540 : 380 },
    ],
    dinner: [
      { name: "Tempeh stir-fry with rice", portion: "150 g tempeh + 1 cup rice", calories: bulk ? 680 : 450 },
      { name: "Black bean chili", portion: "2 cups", calories: bulk ? 560 : 380 },
    ],
    snacks: [
      { name: "Trail mix", portion: bulk ? "40 g" : "20 g", calories: bulk ? 210 : 110 },
      { name: "Soy yogurt + banana", portion: "170 g + 1 banana", calories: 220 },
    ],
    workoutFuel: [
      { name: bulk ? "Banana + soy milk" : "Apple + black coffee", portion: bulk ? "1 banana + 250 ml" : "1 apple", calories: bulk ? 220 : 90 },
      { name: "Pea protein shake", portion: "1 scoop + water", calories: 120 },
    ],
  };

  const vegetarian: MealPlan = {
    breakfast: [
      { name: "Greek yogurt parfait", portion: "250 g yogurt + granola", calories: bulk ? 450 : 300 },
      { name: "Egg omelette & toast", portion: "3 eggs + 2 slices", calories: bulk ? 480 : 340 },
    ],
    lunch: [
      { name: "Paneer grain bowl", portion: "150 g paneer + 1 cup rice", calories: bulk ? 650 : 440 },
      { name: "Cottage cheese wrap", portion: "200 g cottage cheese", calories: bulk ? 520 : 360 },
    ],
    dinner: [
      { name: "Tofu pasta with olive oil", portion: "120 g pasta + 150 g tofu", calories: bulk ? 700 : 470 },
      { name: "Dal, rice & salad", portion: "1.5 cups dal + 1 cup rice", calories: bulk ? 580 : 400 },
    ],
    snacks: [
      { name: "Roasted chickpeas", portion: bulk ? "50 g" : "30 g", calories: bulk ? 180 : 110 },
      { name: "Skyr / yogurt cup", portion: "170 g", calories: 140 },
    ],
    workoutFuel: [
      { name: bulk ? "Banana + milk" : "Rice cakes + honey", portion: bulk ? "1 banana + 250 ml" : "2 cakes", calories: bulk ? 240 : 120 },
      { name: "Whey or casein shake", portion: "1 scoop", calories: 130 },
    ],
  };

  const omnivore: MealPlan = {
    breakfast: [
      { name: "Egg whites, oats & berries", portion: "4 whites + 70 g oats", calories: bulk ? 480 : 330 },
      { name: "Turkey breakfast wrap", portion: "120 g turkey + wrap", calories: bulk ? 520 : 360 },
    ],
    lunch: [
      { name: "Chicken rice bowl", portion: "180 g chicken + 1 cup rice", calories: bulk ? 680 : 460 },
      { name: "Salmon & potato plate", portion: "150 g salmon + 250 g potato", calories: bulk ? 640 : 450 },
    ],
    dinner: [
      { name: "Lean beef stir-fry", portion: "160 g beef + veg + rice", calories: bulk ? 720 : 480 },
      { name: "White fish, quinoa & greens", portion: "180 g fish + 1 cup quinoa", calories: bulk ? 600 : 410 },
    ],
    snacks: [
      { name: bulk ? "Peanut butter toast" : "Rice cake + turkey", portion: bulk ? "2 slices" : "2 cakes", calories: bulk ? 280 : 140 },
      { name: "Greek yogurt", portion: "200 g", calories: 150 },
    ],
    workoutFuel: [
      { name: bulk ? "Banana + whey" : "Whey isolate + water", portion: "1 scoop", calories: bulk ? 250 : 120 },
      { name: "Low-fat chocolate milk", portion: "250 ml", calories: 160 },
    ],
  };

  if (diet === "vegan") return vegan;
  if (diet === "vegetarian") return vegetarian;
  return omnivore;
}

function exercise(
  name: string,
  sets: string,
  reps: string,
  rest: string,
  extra: Partial<Exercise> = {},
): Exercise {
  return { name, sets, reps, rest, ...extra };
}

function workoutsFor(profile: Profile): WorkoutDay[] {
  const bulk = profile.goal === "bulking";
  const sets = profile.experience === "beginner" ? "3" : profile.experience === "intermediate" ? "4" : "4–5";
  const restCompound = bulk ? "2–3 min" : "90–120 sec";
  const restAccessory = bulk ? "90 sec" : "60–75 sec";

  const push: WorkoutDay = {
    day: "Day 1 · Push",
    focus: bulk ? "Chest, shoulders, triceps — hypertrophy" : "Upper push strength + density",
    estimatedMinutes: 65,
    exercises: [
      exercise("Barbell or dumbbell bench press", sets, bulk ? "6–8" : "8–10", restCompound),
      exercise("Overhead press", sets, "8–10", restCompound),
      exercise("Incline dumbbell press", "3", "8–12", restAccessory),
      exercise("Lateral raises", "3", "12–15", "45–60 sec"),
      exercise("Triceps pushdown or dips", "3", "10–12", restAccessory),
    ],
  };

  const pull: WorkoutDay = {
    day: "Day 2 · Pull",
    focus: "Back and biceps — compound rows and vertical pulls",
    estimatedMinutes: 65,
    exercises: [
      exercise("Pull-ups or lat pulldown", sets, "6–10", restCompound),
      exercise("Barbell or chest-supported row", sets, "6–10", restCompound),
      exercise("Seated cable row", "3", "10–12", restAccessory),
      exercise("Face pulls", "3", "12–15", "45–60 sec"),
      exercise("Dumbbell curls", "3", "10–12", restAccessory),
    ],
  };

  const legs: WorkoutDay = {
    day: "Day 3 · Legs",
    focus: bulk ? "Squat pattern + posterior chain growth" : "Lower body strength + metabolic work",
    estimatedMinutes: 70,
    exercises: [
      exercise("Back squat or goblet squat", sets, bulk ? "5–8" : "8–10", restCompound),
      exercise("Romanian deadlift", sets, "8–10", restCompound),
      exercise("Walking lunges", "3", "10/leg", restAccessory),
      exercise("Leg press or step-ups", "3", "10–12", restAccessory),
      exercise("Calf raises", "3", "12–15", "45 sec"),
    ],
  };

  const upper: WorkoutDay = {
    day: "Day 4 · Upper",
    focus: "Horizontal press/pull balance",
    estimatedMinutes: 60,
    exercises: [
      exercise("Incline press", "3–4", "8–12", restCompound),
      exercise("Single-arm dumbbell row", "3–4", "8–12", restAccessory),
      exercise("Arnold press or machine press", "3", "10–12", restAccessory),
      exercise("Cable fly or pec deck", "3", "12–15", "45–60 sec"),
      exercise("Hammer curls + triceps extensions", "3", "10–12", restAccessory),
    ],
  };

  const lower: WorkoutDay = {
    day: "Day 5 · Lower / posterior",
    focus: "Hinge emphasis and unilateral work",
    estimatedMinutes: 60,
    exercises: [
      exercise("Deadlift variation (trap bar or conventional)", "3–4", bulk ? "4–6" : "5–8", restCompound),
      exercise("Bulgarian split squat", "3", "8–10/leg", restAccessory),
      exercise("Hip thrust or glute bridge", "3", "8–12", restAccessory),
      exercise("Leg curl", "3", "10–12", "60 sec"),
      exercise("Farmer carry", "3", "30–40 m", "60 sec"),
    ],
  };

  const full: WorkoutDay = {
    day: "Full body",
    focus: "Compound lifts covering the whole body",
    estimatedMinutes: 70,
    exercises: [
      exercise("Squat pattern", sets, "6–10", restCompound),
      exercise("Horizontal press", sets, "6–10", restCompound),
      exercise("Row or pull-up", sets, "6–10", restCompound),
      exercise("Romanian deadlift or hip hinge", "3", "8–10", restAccessory),
      exercise("Core: plank + dead bug", "3", "30–45 sec / 8/side", "45 sec"),
    ],
  };

  const cardioCore: WorkoutDay = {
    day: "Conditioning + core",
    focus: "Walking, cardio, and core while keeping strength the priority",
    estimatedMinutes: 45,
    exercises: [
      exercise("Brisk walk or incline treadmill", "1", "—", "—", {
        duration: "30–40 min",
        estimatedBurn: 220,
        notes: "Zone 2 — conversational pace",
      }),
      exercise("Bike or rower intervals", "6–8", "40 sec work / 80 sec easy", "as listed", {
        duration: "16–20 min",
        estimatedBurn: 180,
      }),
      exercise("Hanging knee raises", "3", "10–12", "45 sec"),
      exercise("Side plank", "3", "25–40 sec/side", "30 sec"),
    ],
  };

  const walk: WorkoutDay = {
    day: "Active recovery",
    focus: "Steps, mobility, and low-stress calorie burn",
    estimatedMinutes: 40,
    exercises: [
      exercise("Outdoor walk", "1", "—", "—", {
        duration: "35–50 min",
        estimatedBurn: 180,
        notes: "Aim for 8–10k steps today",
      }),
      exercise("Hip / thoracic mobility flow", "2", "6–8 moves", "as needed", { duration: "10 min" }),
    ],
  };

  if (profile.goal === "cutting") {
    const map: Record<number, WorkoutDay[]> = {
      3: [full, { ...full, day: "Day 2 · Full body B" }, cardioCore],
      4: [push, pull, legs, cardioCore],
      5: [push, pull, legs, upper, cardioCore],
      6: [push, pull, legs, upper, lower, walk],
    };
    return map[profile.workoutDays];
  }

  const map: Record<number, WorkoutDay[]> = {
    3: [
      { ...full, day: "Day 1 · Full body A" },
      { ...full, day: "Day 2 · Full body B", exercises: full.exercises.map((e) => ({ ...e })) },
      { ...full, day: "Day 3 · Full body C" },
    ],
    4: [push, pull, legs, upper],
    5: [push, pull, legs, upper, lower],
    6: [push, pull, legs, upper, lower, { ...walk, day: "Day 6 · Mobility & light pump" }],
  };
  return map[profile.workoutDays];
}

function tips(goal: Profile["goal"]): string[] {
  if (goal === "bulking") {
    return [
      "Sleep 7–9 hours so recovery and muscle protein synthesis can keep up with training.",
      "Drink enough water (about 30–40 ml per kg of body weight) to support performance.",
      "Weigh yourself 2–3 mornings per week and use a weekly average — expect 0.25–0.5 kg gain.",
      "Keep most calories from protein-rich meals, not from excessive junk food surplus.",
      "Add a small extra serving of rice, oats, or olive oil if the scale stalls for 2 weeks.",
    ];
  }
  return [
    "Preserve muscle: keep lifting heavy compounds even while calories are lower.",
    "Hit your protein target first; fill remaining calories with high-volume produce and carbs around training.",
    "Aim for 8–10k steps per day — walking is the easiest extra burn.",
    "Sleep and hydration still drive fat loss by supporting training quality and hunger control.",
    "Avoid extreme calorie restriction. If energy crashes, raise food slightly rather than adding endless cardio.",
  ];
}

function progression(profile: Profile): string[] {
  const base = [
    "Add 2.5–5 lb (1–2 kg) to a lift when you complete the top of the rep range with solid form.",
    `Follow this block for ${profile.goal === "bulking" ? "8–12" : "8–10"} weeks, then deload for 5–7 days.`,
    "If a session is missed, skip ahead — do not double up high-fatigue days.",
  ];
  if (profile.experience === "beginner") {
    base.push("Master technique before chasing load. Film a set every 2 weeks.");
  } else if (profile.experience === "advanced") {
    base.push("Use double progression: first add reps, then add load on the next session.");
  }
  return base;
}

export function generateSamplePlan(profile: Profile): FitnessPlan {
  const bmi = calcBmi(profile.weightKg, profile.heightCm);
  const maintenance = calcMaintenance(profile);
  const delta = calorieDelta(profile.goal);
  const calorieTarget = Math.max(1400, maintenance + delta);
  const macros = calcMacros(profile.weightKg, calorieTarget, profile.goal);
  const rawMeals = mealsForDiet(profile.dietPreference, profile.goal);
  const pick = (items: MealItem[], share: number) => {
    const filtered = avoidAllergies(items, profile.allergies);
    const source = filtered.length ? filtered : items;
    return scaleCalories(source, Math.round(calorieTarget * share));
  };
  const meals: MealPlan = {
    breakfast: pick(rawMeals.breakfast, 0.25),
    lunch: pick(rawMeals.lunch, 0.3),
    dinner: pick(rawMeals.dinner, 0.3),
    snacks: pick(rawMeals.snacks, 0.1),
    workoutFuel: pick(rawMeals.workoutFuel, 0.05),
  };

  return {
    generatedAt: new Date().toISOString(),
    source: "sample",
    bmi,
    bmiCategory: bmiCategory(bmi),
    maintenanceCalories: maintenance,
    calorieTarget,
    calorieDelta: delta,
    macros,
    durationWeeks: profile.goal === "bulking" ? "8–12 weeks" : "8–12 weeks",
    weeklyProgressTarget: weeklyWeightTarget(profile.goal),
    weeklyCardioBurn: weeklyCardioBurn(profile),
    meals,
    workouts: workoutsFor(profile),
    tips: tips(profile.goal),
    progression: progression(profile),
  };
}
