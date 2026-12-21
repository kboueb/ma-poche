-- maPoche — Migration : dettes et créances entre particuliers
-- direction 'lent'     : j'ai prêté, la personne me doit (créance)
-- direction 'borrowed' : j'ai emprunté, je dois à la personne (dette)
-- Dépend de : init.sql (accounts, transactions). Idempotente : peut être rejouée sans risque.

-- ==========================================
-- PERSONAL_DEBTS
-- ==========================================
CREATE TABLE IF NOT EXISTS personal_debts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  direction TEXT CHECK (direction IN ('lent','borrowed')) NOT NULL,
  person_name TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  description TEXT,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  closed_at DATE,                      -- classée sans remboursement complet (abandon, oubli)
  notes TEXT,
  transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL, -- sortie / entrée d'argent au départ
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE personal_debts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pd_select" ON personal_debts;
DROP POLICY IF EXISTS "pd_insert" ON personal_debts;
DROP POLICY IF EXISTS "pd_update" ON personal_debts;
DROP POLICY IF EXISTS "pd_delete" ON personal_debts;
CREATE POLICY "pd_select" ON personal_debts FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "pd_insert" ON personal_debts FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "pd_update" ON personal_debts FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "pd_delete" ON personal_debts FOR DELETE USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_personal_debts_user ON personal_debts(user_id);

-- ==========================================
-- PERSONAL_DEBT_REPAYMENTS (remboursements, partiels ou complets)
-- ==========================================
CREATE TABLE IF NOT EXISTS personal_debt_repayments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  debt_id UUID REFERENCES personal_debts(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  note TEXT,
  transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE personal_debt_repayments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pdr_select" ON personal_debt_repayments;
DROP POLICY IF EXISTS "pdr_insert" ON personal_debt_repayments;
DROP POLICY IF EXISTS "pdr_update" ON personal_debt_repayments;
DROP POLICY IF EXISTS "pdr_delete" ON personal_debt_repayments;
CREATE POLICY "pdr_select" ON personal_debt_repayments FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "pdr_insert" ON personal_debt_repayments FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (SELECT 1 FROM personal_debts d WHERE d.id = personal_debt_repayments.debt_id AND d.user_id = auth.uid())
  );
CREATE POLICY "pdr_update" ON personal_debt_repayments FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "pdr_delete" ON personal_debt_repayments FOR DELETE USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_personal_debt_repayments_debt ON personal_debt_repayments(debt_id);
