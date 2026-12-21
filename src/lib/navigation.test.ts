import { describe, it, expect } from "vitest";
import { SPACES, SYSTEM_ENTRY, allDestinations, entryForPath, spaceForPath } from "./navigation";

describe("navigation", () => {
  it("range chaque route dans son espace", () => {
    expect(spaceForPath("/")).toBe("perso");
    expect(spaceForPath("/recurrentes")).toBe("perso");
    expect(spaceForPath("/simulateur")).toBe("perso");
    expect(spaceForPath("/dettes")).toBe("perso");
    expect(spaceForPath("/pro")).toBe("pro");
    expect(spaceForPath("/devis")).toBe("pro");
    expect(spaceForPath("/temps")).toBe("pro");
    expect(spaceForPath("/settings")).toBeNull();
    expect(spaceForPath("/categories")).toBeNull();
  });

  it("rattache les onglets à leur entrée parente", () => {
    expect(entryForPath("/recurrentes")?.to).toBe("/transactions");
    expect(entryForPath("/objectifs")?.to).toBe("/budgets");
    expect(entryForPath("/devis")?.to).toBe("/factures");
    expect(entryForPath("/categories")).toBe(SYSTEM_ENTRY);
    expect(entryForPath("/inconnu")).toBeNull();
  });

  it("n'affecte chaque route qu'à une seule entrée", () => {
    const all = [...SPACES.perso.entries, ...SPACES.pro.entries, SYSTEM_ENTRY]
      .flatMap((e) => (e.tabs ? e.tabs.map((t) => t.to) : [e.to]));
    expect(new Set(all).size).toBe(all.length);
  });

  it("garde des navigations courtes", () => {
    expect(SPACES.perso.entries.length).toBeLessThanOrEqual(6);
    expect(SPACES.pro.entries.length).toBeLessThanOrEqual(5);
  });

  it("liste chaque page une fois, avec son espace, pour la palette", () => {
    const all = allDestinations();
    expect(new Set(all.map((d) => d.to)).size).toBe(all.length);
    expect(all.find((d) => d.to === "/devis")).toMatchObject({ space: "pro", parent: "Factures" });
    expect(all.find((d) => d.to === "/recurrentes")).toMatchObject({ space: "perso", parent: "Transactions" });
    expect(all.find((d) => d.to === "/categories")).toMatchObject({ space: null, parent: "Réglages" });
    expect(all.every((d) => d.keywords.length > 0)).toBe(true);
  });
});
