import { describe, it, expect } from "vitest";
import { computeReceivables } from "./receivables";
import type { Invoice, InvoicePayment, InvoiceItem } from "@/types";

const TODAY = "2026-12-20";

function inv(over: Partial<Invoice> & { id: string }): Invoice {
  return {
    user_id: "u", project_id: null, number: `F-${over.id}`, status: "sent", issue_date: "2026-11-01",
    due_date: null, vat_rate: 0, notes: null, issuer_name: "Moi", issuer_details: null,
    client_details: "contact@client.fr", payment_terms: null, transaction_id: null, paid_at: null,
    created_at: "2026-11-01", items: [], payments: [], ...over,
  } as Invoice;
}
const item = (quantity: number, unit_price: number) => ({ quantity, unit_price }) as InvoiceItem;
const pay = (over: Partial<InvoicePayment>) => ({
  id: "p", invoice_id: "i", label: "Échéance", amount_due: 0, amount_paid: 0,
  due_date: null, paid_date: null, status: "pending", ...over,
}) as InvoicePayment;

describe("computeReceivables", () => {
  it("ignore brouillons, factures payées et annulées", () => {
    const r = computeReceivables([
      inv({ id: "a", status: "draft", items: [item(1, 100)] }),
      inv({ id: "b", status: "paid", items: [item(1, 100)] }),
      inv({ id: "c", status: "cancelled", items: [item(1, 100)] }),
    ], TODAY);
    expect(r.items).toHaveLength(0);
    expect(r.total).toBe(0);
  });

  it("compte une facture sans échéancier pour son TTC", () => {
    const r = computeReceivables([inv({ id: "a", vat_rate: 20, due_date: "2026-12-30", items: [item(2, 100.05)] })], TODAY);
    expect(r.items[0].amount).toBe(240.12);
    expect(r.items[0].daysUntil).toBe(10);
    expect(r.dueSoon).toEqual({ total: 240.12, count: 1 });
  });

  it("ne garde que le reste dû des échéances non soldées", () => {
    const r = computeReceivables([inv({
      id: "a",
      payments: [
        pay({ id: "1", amount_due: 500, amount_paid: 500, status: "paid", due_date: "2026-11-01" }),
        pay({ id: "2", amount_due: 500, amount_paid: 200, due_date: "2026-12-01", label: "Solde" }),
      ],
    })], TODAY);
    expect(r.items).toHaveLength(1);
    expect(r.items[0]).toMatchObject({ label: "Solde", amount: 300, daysUntil: -19 });
    expect(r.overdue).toEqual({ total: 300, count: 1 });
  });

  it("trie retards d'abord, sans date en dernier", () => {
    const r = computeReceivables([
      inv({ id: "nodate", items: [item(1, 10)] }),
      inv({ id: "later", due_date: "2027-03-01", items: [item(1, 10)] }),
      inv({ id: "late", due_date: "2026-12-01", items: [item(1, 10)] }),
    ], TODAY);
    expect(r.items.map((x) => x.invoiceId)).toEqual(["late", "later", "nodate"]);
    expect(r.total).toBe(30);
    expect(r.dueSoon.count).toBe(0);
  });
});
