import { ShieldAlert } from "lucide-react";

export function HealthDisclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      className={`flex gap-3 rounded-2xl border border-line bg-card/70 ${compact ? "p-3 text-xs" : "p-4 text-sm"} text-muted`}
      role="note"
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent-2" aria-hidden />
      <p>
        FitPath provides general fitness guidance, not medical advice. Results vary by genetics, sleep, stress, and
        adherence. Consult a qualified professional before changing diet or training, especially if you have a medical
        condition.
      </p>
    </aside>
  );
}
