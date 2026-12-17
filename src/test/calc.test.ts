import { describe, expect, it } from "vitest";

import { calcWater, cuppingTotal, ratioLabel } from "@/lib/calc";

describe("Kalkulator rasio", () => {
  it("15 gram kopi dengan rasio 1:15 butuh 225 ml air", () => {
    expect(calcWater(15, 15)).toBe(225);
  });

  it("menghitung semua pilihan rasio untuk 20 gram", () => {
    expect([12, 15, 16, 18].map((r) => calcWater(20, r))).toEqual([240, 300, 320, 360]);
  });

  it("mengembalikan 0 untuk berat kopi kosong atau negatif", () => {
    expect(calcWater(0, 15)).toBe(0);
    expect(calcWater(-5, 15)).toBe(0);
    expect(calcWater(Number.NaN, 15)).toBe(0);
  });

  it("menampilkan rasio dari berat kopi dan jumlah air", () => {
    expect(ratioLabel(15, 225)).toBe("1:15");
  });
});

describe("Simulasi cupping", () => {
  it("menjumlahkan 10 atribut", () => {
    expect(cuppingTotal(Array.from({ length: 10 }, () => 8)).final).toBe(80);
  });

  it("mengurangi defects secara terpisah: taint 2 poin, fault 4 poin per cangkir", () => {
    const result = cuppingTotal(Array.from({ length: 10 }, () => 8), 1, 2);
    expect(result.sum).toBe(80);
    expect(result.defects).toBe(10);
    expect(result.final).toBe(70);
  });
});
