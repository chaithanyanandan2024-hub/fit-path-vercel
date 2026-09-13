"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { hashPassword } from "./auth";
import { planProvider } from "./plan-provider";
import { getStore, saveStore } from "./storage";
import type { DailyCheck, FitnessPlan, Profile, ProgressState } from "./types";

type AppContextValue = {
  ready: boolean;
  email: string | null;
  profile: Profile | null;
  plan: FitnessPlan | null;
  progress: ProgressState;
  generating: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  signup: (email: string, password: string) => Promise<string | null>;
  logout: () => void;
  saveProfileAndPlan: (profile: Profile) => Promise<void>;
  addWeightLog: (weightKg: number, date?: string) => void;
  toggleCheck: (field: keyof Omit<DailyCheck, "date">) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

const emptyProgress = (): ProgressState => ({ weightLogs: [], dailyChecks: [] });

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [plan, setPlan] = useState<FitnessPlan | null>(null);
  const [progress, setProgress] = useState<ProgressState>(emptyProgress());
  const [generating, setGenerating] = useState(false);

  const hydrate = useCallback((session: string | null) => {
    const store = getStore();
    setEmail(session);
    if (!session) {
      setProfile(null);
      setPlan(null);
      setProgress(emptyProgress());
      return;
    }
    setProfile((store.profiles[session] as Profile) ?? null);
    setPlan((store.plans[session] as FitnessPlan) ?? null);
    setProgress((store.progress[session] as ProgressState) ?? emptyProgress());
  }, []);

  useEffect(() => {
    const store = getStore();
    hydrate(store.sessionEmail);
    setReady(true);
  }, [hydrate]);

  const login = useCallback(async (rawEmail: string, password: string) => {
    const store = getStore();
    const normalized = rawEmail.trim().toLowerCase();
    const user = store.users.find((u) => u.email === normalized);
    if (!user) return "No account found for that email. Try signing up.";
    const hash = await hashPassword(password);
    if (hash !== user.passwordHash) return "Incorrect password. Please try again.";
    store.sessionEmail = normalized;
    saveStore(store);
    hydrate(normalized);
    return null;
  }, [hydrate]);

  const signup = useCallback(async (rawEmail: string, password: string) => {
    const store = getStore();
    const normalized = rawEmail.trim().toLowerCase();
    if (store.users.some((u) => u.email === normalized)) {
      return "An account with that email already exists. Log in instead.";
    }
    store.users.push({
      email: normalized,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    });
    store.sessionEmail = normalized;
    saveStore(store);
    hydrate(normalized);
    return null;
  }, [hydrate]);

  const logout = useCallback(() => {
    const store = getStore();
    store.sessionEmail = null;
    saveStore(store);
    hydrate(null);
  }, [hydrate]);

  const saveProfileAndPlan = useCallback(async (nextProfile: Profile) => {
    if (!email) return;
    setGenerating(true);
    try {
      const nextPlan = await planProvider.generate(nextProfile);
      const store = getStore();
      store.profiles[email] = nextProfile;
      store.plans[email] = nextPlan;
      saveStore(store);
      setProfile(nextProfile);
      setPlan(nextPlan);
    } finally {
      setGenerating(false);
    }
  }, [email]);

  const addWeightLog = useCallback((weightKg: number, date = todayISO()) => {
    if (!email) return;
    setProgress((current) => {
      const filtered = current.weightLogs.filter((log) => log.date !== date);
      const next: ProgressState = {
        ...current,
        weightLogs: [...filtered, { date, weightKg }].sort((a, b) => a.date.localeCompare(b.date)),
      };
      const store = getStore();
      store.progress[email] = next;
      saveStore(store);
      return next;
    });
  }, [email]);

  const toggleCheck = useCallback((field: keyof Omit<DailyCheck, "date">) => {
    if (!email) return;
    const date = todayISO();
    setProgress((current) => {
      const existing = current.dailyChecks.find((c) => c.date === date) ?? {
        date,
        workout: false,
        water: false,
        meals: false,
      };
      const updated = { ...existing, [field]: !existing[field] };
      const next: ProgressState = {
        ...current,
        dailyChecks: [...current.dailyChecks.filter((c) => c.date !== date), updated],
      };
      const store = getStore();
      store.progress[email] = next;
      saveStore(store);
      return next;
    });
  }, [email]);

  const value = useMemo(
    () => ({
      ready,
      email,
      profile,
      plan,
      progress,
      generating,
      login,
      signup,
      logout,
      saveProfileAndPlan,
      addWeightLog,
      toggleCheck,
    }),
    [ready, email, profile, plan, progress, generating, login, signup, logout, saveProfileAndPlan, addWeightLog, toggleCheck],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export function useTodayCheck(checks: DailyCheck[]): DailyCheck {
  const date = todayISO();
  return checks.find((c) => c.date === date) ?? { date, workout: false, water: false, meals: false };
}
