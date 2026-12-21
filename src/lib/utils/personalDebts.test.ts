import { describe, it, expect } from "vitest";
import type { PersonalDebt } from "@/types";
import {
  repaidAmount, remainingAmount, debtStatus, summarizeDebts, balancesByPerson, sortDebts,
} from "./personalDebts";

const TODAY = "2026-12-21";

let seq = 0;
function debt(p: Partial<PersonalDebt> & { repaid?: number[] } = {}): PersonalDebt {
  const id = `d${++seq}`;
  const { repaid = [], ...rest } = p;
  return {
    id, user_id: "u", direction: "lent", person_name: "Awa", amount: 100_000,
    description: null, start_date: "2026-11-01", due_date: null, closed_at: null,
    notes: null, transaction_id: null, created_at: "",
    repayments: repaid.map((amount, i) => ({
      id: `${id}r${i}`, user_id: "u", debt_id: id, amount, date: "2026-12-01",
      note: null, transaction_id: null, created_at: "",
    })),
    ...rest,
  };
}

describe("remboursements", () => {
  it("additionne les remboursements partiels au centime", () => {
    const d = debt({ amount: 100, repaid: [33.33, 33.33] });
    expect(repaidAmount(d)).toBe(66.66);
    expect(remainingAmount(d)).toBe(33.34);
  });

  it("ne descend jamais sous zéro quand on rembourse trop", () => {
    expect(remainingAmount(debt({ amount: 50, repaid: [80] }))).toBe(0);
  });

  it("une dette classée ne compte plus", () => {
    expect(remainingAmount(debt({ closed_at: "2026-12-10" }))).toBe(0);
  });
});

describe("statut", () => {
  it("passe en retard après l'échéance, pas le jour même", () => {
    expect(debtStatus(debt({ due_date: "2026-12-20" }), TODAY)).toBe("overdue");
    expect(debtStatus(debt({ due_date: TODAY }), TODAY)).toBe("open");
    expect(debtStatus(debt(), TODAY)).toBe("open");
  });

  it("soldée l'emporte sur le retard, classée sur tout", () => {
    expect(debtStatus(debt({ amount: 10, repaid: [10], due_date: "2026-01-01" }), TODAY)).toBe("settled");
    expect(debtStatus(debt({ closed_at: "2026-12-01", due_date: "2026-01-01" }), TODAY)).toBe("closed");
  });
});

describe("synthèse", () => {
  it("sépare ce qu'on me doit et ce que je dois, sur les restes dus", () => {
    const s = summarizeDebts([
      debt({ direction: "lent", amount: 100_000, repaid: [40_000] }),
      debt({ direction: "lent", amount: 20_000, due_date: "2026-12-01" }),
      debt({ direction: "borrowed", amount: 75_000 }),
      debt({ direction: "borrowed", amount: 5_000, repaid: [5_000] }),
    ], TODAY);
    expect(s).toEqual({ owedToMe: 80_000, iOwe: 75_000, net: 5_000, overdueCount: 1, activeCount: 3 });
  });

  it("regroupe par personne sans tenir compte de la casse", () => {
    const rows = balancesByPerson([
      debt({ person_name: "Awa", direction: "lent", amount: 30_000 }),
      debt({ person_name: " awa ", direction: "borrowed", amount: 10_000 }),
      debt({ person_name: "Moussa", direction: "borrowed", amount: 50_000 }),
      debt({ person_name: "Fatou", amount: 1_000, repaid: [1_000] }),
    ]);
    expect(rows).toEqual([
      { name: "Moussa", owedToMe: 0, iOwe: 50_000, net: -50_000 },
      { name: "Awa", owedToMe: 30_000, iOwe: 10_000, net: 20_000 },
    ]);
  });
});

describe("tri", () => {
  it("retards, puis échéances proches, puis soldées", () => {
    const late = debt({ due_date: "2026-12-01" });
    const soon = debt({ due_date: "2027-01-05" });
    const noDue = debt();
    const done = debt({ amount: 10, repaid: [10] });
    expect(sortDebts([done, noDue, soon, late], TODAY).map((d) => d.id)).toEqual([late.id, soon.id, noDue.id, done.id]);
  });
});
