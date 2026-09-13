import type { FitnessPlan, Profile } from "./types";
import { generateSamplePlan } from "./sample-plan";

export interface PlanProvider {
  generate(profile: Profile): Promise<FitnessPlan>;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Swap this class for an AI or nutrition API later. */
export class SamplePlanProvider implements PlanProvider {
  async generate(profile: Profile): Promise<FitnessPlan> {
    await delay(700);
    return generateSamplePlan(profile);
  }
}

export const planProvider: PlanProvider = new SamplePlanProvider();
