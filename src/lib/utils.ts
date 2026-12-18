import { T } from "@/lib/data";

export function cx(...args: (string | boolean | undefined | null)[]): string {
  return args.filter(Boolean).join(" ");
}

export function statusColor(status: string) {
  if (status === "non-evalue") return { text: "text-slate-500", bg: "bg-slate-100", hex: T.muted, label: "Non évalué" };
  if (status === "fort") return { text: "text-green-600", bg: "bg-green-50", hex: T.green, label: "Fort" };
  if (status === "moyen") return { text: "text-orange-600", bg: "bg-orange-50", hex: T.orange, label: "Moyen" };
  return { text: "text-red-600", bg: "bg-red-50", hex: T.red, label: "Faible" };
}

export function domainColors(isDark: boolean) {
  return {
    bg: isDark ? T.bgDark : T.bg,
    card: isDark ? T.cardDark : T.card,
    border: isDark ? T.borderDark : T.border,
    text: isDark ? T.textDark : T.text,
    muted: isDark ? T.mutedDark : T.muted,
  };
}
