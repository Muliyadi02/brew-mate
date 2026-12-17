export const RATIO_OPTIONS = [12, 15, 16, 18] as const;

/** Jumlah air (ml) = berat kopi (g) × angka rasio. */
export function calcWater(coffeeGram: number, ratio: number): number {
  if (!Number.isFinite(coffeeGram) || !Number.isFinite(ratio) || coffeeGram <= 0 || ratio <= 0) {
    return 0;
  }
  return Math.round(coffeeGram * ratio * 10) / 10;
}

export function ratioLabel(coffeeGram: number, waterMl: number): string {
  if (coffeeGram <= 0 || waterMl <= 0) return "-";
  return `1:${Math.round((waterMl / coffeeGram) * 10) / 10}`;
}

export const TAINT_PENALTY = 2;
export const FAULT_PENALTY = 4;

/** Total cupping = jumlah skor atribut − defects (taint 2 poin/cangkir, fault 4 poin/cangkir). */
export function cuppingTotal(scores: number[], taintCups = 0, faultCups = 0) {
  const sum = scores.reduce((a, b) => a + b, 0);
  const defects = taintCups * TAINT_PENALTY + faultCups * FAULT_PENALTY;
  return { sum, defects, final: Math.max(0, sum - defects) };
}

export function cuppingGrade(final: number): string {
  if (final >= 90) return "Luar biasa (Outstanding)";
  if (final >= 85) return "Sangat istimewa (Excellent)";
  if (final >= 80) return "Sangat baik (rentang specialty)";
  return "Di bawah rentang specialty";
}
