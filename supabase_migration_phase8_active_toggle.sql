-- ==============================================================================
-- FINANÇAS DA FAMÍLIA - FASE 8: ATIVAÇÃO / DESATIVAÇÃO COM MEMÓRIA TEMPORAL
-- ==============================================================================
-- Permite desativar e reativar contas, cartões e lançamentos sem apagar dados,
-- com suporte a reativação retroativa ou prospectiva (a partir da reativação).

-- 1. Contas Bancárias & Carteiras
ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS disabled_at TEXT;

ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS inactive_periods JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Sincroniza contas previamente arquivadas para is_active = FALSE
UPDATE public.accounts
SET is_active = FALSE
WHERE archived = TRUE AND is_active = TRUE;

-- 2. Cartões de Crédito
ALTER TABLE public.cards
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.cards
  ADD COLUMN IF NOT EXISTS disabled_at TEXT;

ALTER TABLE public.cards
  ADD COLUMN IF NOT EXISTS inactive_periods JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Sincroniza cartões previamente arquivados para is_active = FALSE
UPDATE public.cards
SET is_active = FALSE
WHERE archived = TRUE AND is_active = TRUE;

-- 3. Lançamentos Financeiros (Transações)
ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS disabled_at TEXT;

CREATE INDEX IF NOT EXISTS idx_accounts_is_active ON public.accounts(is_active);
CREATE INDEX IF NOT EXISTS idx_cards_is_active ON public.cards(is_active);
CREATE INDEX IF NOT EXISTS idx_transactions_is_active ON public.transactions(is_active);
