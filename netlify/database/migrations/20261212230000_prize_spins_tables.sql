
-- RustySpoons Prize Spins: initial database migration
-- Does not modify existing Tip4Serv tables.

CREATE TABLE IF NOT EXISTS public.prize_spin_config (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    wipe_anchor TIMESTAMPTZ NOT NULL,
    wipe_interval_days INTEGER NOT NULL CHECK (wipe_interval_days = 14),
    spins_per_wipe_boosted INTEGER NOT NULL DEFAULT 2
        CHECK (spins_per_wipe_boosted = 2),
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.prize_spin_config
    (id, wipe_anchor, wipe_interval_days, spins_per_wipe_boosted)
VALUES
    (1, '2026-12-17 19:00:00+00', 14, 2)
ON CONFLICT (id) DO NOTHING;


-- RustySpoons Prize Spins: additional database tables
-- Does not modify existing Tip4Serv tables.

-- Player spin-credit balances
CREATE TABLE IF NOT EXISTS public.prize_spin_balances (
    customer_key TEXT PRIMARY KEY,
    spins_available INTEGER NOT NULL DEFAULT 0
        CHECK (spins_available >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Verified purchases that grant spin credits
CREATE TABLE IF NOT EXISTS public.prize_spin_purchases (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    payment_id TEXT NOT NULL UNIQUE,
    customer_key TEXT NOT NULL,
    spins_purchased INTEGER NOT NULL CHECK (spins_purchased > 0),
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prize catalogue and published odds
CREATE TABLE IF NOT EXISTS public.prize_spin_prizes (
    prize_id TEXT PRIMARY KEY,
    prize_name TEXT NOT NULL,
    rarity TEXT NOT NULL CHECK (
        rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')
    ),
    standard_odds NUMERIC(6,4) NOT NULL
        CHECK (standard_odds >= 0 AND standard_odds <= 100),
    boosted_odds NUMERIC(6,4) NOT NULL
        CHECK (boosted_odds >= 0 AND boosted_odds <= 100),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.prize_spin_prizes
    (prize_id, prize_name, rarity, standard_odds, boosted_odds, display_order)
VALUES
    ('tommy-kit', 'Tommy Kit', 'common', 8, 5, 1),
    ('sar-kit', 'SAR Kit', 'common', 7, 5, 2),
    ('mp5-kit', 'MP5 Kit', 'common', 7, 6, 3),
    ('road-sign-kit', 'Road Sign Kit', 'uncommon', 9, 8, 4),
    ('sulfur-5000', 'Sulfur ×5,000', 'uncommon', 9, 8, 5),
    ('scrap-500', 'Scrap ×500', 'uncommon', 9, 8, 6),
    ('ak-kit', 'AK Kit', 'rare', 10, 11, 7),
    ('resource-kit-10k', '10K Resource Kit', 'rare', 9, 9, 8),
    ('ak-full-metal', 'AK + Full Metal', 'rare', 10, 11, 9),
    ('mp5-full-metal', 'MP5 + Full Metal', 'epic', 6, 7, 10),
    ('explosive-556-256', 'Explosive 5.56 Ammo ×256', 'epic', 6, 7, 11),
    ('bradley-kit', 'Bradley Kit', 'epic', 5, 7, 12),
    ('m249-full-metal', 'M249 + Full Metal', 'legendary', 2.5, 4, 13),
    ('rockets-50', 'Rockets ×50', 'legendary', 2.5, 4, 14)
ON CONFLICT (prize_id) DO UPDATE SET
    prize_name = EXCLUDED.prize_name,
    rarity = EXCLUDED.rarity,
    standard_odds = EXCLUDED.standard_odds,
    boosted_odds = EXCLUDED.boosted_odds,
    display_order = EXCLUDED.display_order;


CREATE TABLE IF NOT EXISTS public.prize_spin_purchases (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    payment_id TEXT NOT NULL UNIQUE
        REFERENCES public.tip4serv_payments(payment_id),
    customer_key TEXT NOT NULL,
    spins_granted INTEGER NOT NULL CHECK (spins_granted > 0),
    spins_used INTEGER NOT NULL DEFAULT 0
        CHECK (spins_used >= 0 AND spins_used <= spins_granted),
    payment_status TEXT NOT NULL DEFAULT 'paid'
        CHECK (payment_status IN ('paid', 'refunded')),
    mode TEXT NOT NULL DEFAULT 'test'
        CHECK (mode IN ('test', 'live')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prize_spin_purchases_customer
ON public.prize_spin_purchases(customer_key);


CREATE TABLE IF NOT EXISTS public.prize_spin_results (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_key TEXT NOT NULL,
    wipe_number BIGINT NOT NULL,
    spin_number INTEGER NOT NULL CHECK (spin_number > 0),
    odds_type TEXT NOT NULL CHECK (odds_type IN ('boosted', 'standard')),
    prize_id TEXT NOT NULL
        REFERENCES public.prize_spin_prizes(prize_id),
    odds_at_spin NUMERIC(6,4) NOT NULL,
    purchase_id BIGINT NOT NULL
        REFERENCES public.prize_spin_purchases(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (customer_key, wipe_number, spin_number)
);

CREATE INDEX IF NOT EXISTS idx_prize_spin_results_customer
ON public.prize_spin_results(customer_key, created_at DESC);


-- Individual spin results
CREATE TABLE IF NOT EXISTS public.prize_spin_results (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_key TEXT NOT NULL,
    purchase_id BIGINT REFERENCES public.prize_spin_purchases(id),
    prize_id TEXT NOT NULL REFERENCES public.prize_spin_prizes(prize_id),
    odds_type TEXT NOT NULL CHECK (odds_type IN ('boosted', 'standard')),
    wipe_started_at TIMESTAMPTZ NOT NULL,
    odds_snapshot JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prize delivery queue
CREATE TABLE IF NOT EXISTS public.prize_spin_deliveries (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    spin_result_id BIGINT NOT NULL UNIQUE
        REFERENCES public.prize_spin_results(id),
    customer_key TEXT NOT NULL,
    prize_id TEXT NOT NULL
        REFERENCES public.prize_spin_prizes(prize_id),
    delivery_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (delivery_status IN ('pending', 'processing', 'delivered', 'failed')),
        CHECK (
            delivery_status IN ('pending', 'processing', 'delivered', 'failed')
        ),
    external_reference TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prize_spin_deliveries_pending
ON public.prize_spin_deliveries(delivery_status, created_at);
-- Indexes for player history and delivery processing
CREATE INDEX IF NOT EXISTS idx_prize_spin_results_customer
ON public.prize_spin_results(customer_key, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_prize_spin_results_wipe
ON public.prize_spin_results(customer_key, wipe_started_at);

CREATE INDEX IF NOT EXISTS idx_prize_spin_deliveries_pending
ON public.prize_spin_deliveries(delivery_status, created_at);

-- Published prize schedule
INSERT INTO public.prize_spin_prizes
    (prize_id, prize_name, rarity, standard_odds, boosted_odds, display_order)
VALUES
    ('tommy_kit', 'Tommy Kit', 'common', 8, 5, 1),
    ('sar_kit', 'SAR Kit', 'common', 7, 5, 2),
    ('mp5_kit', 'MP5 Kit', 'common', 7, 6, 3),
    ('road_sign_kit', 'Road Sign Kit', 'uncommon', 9, 8, 4),
    ('sulfur_5000', 'Sulfur ×5,000', 'uncommon', 9, 8, 5),
    ('scrap_500', 'Scrap ×500', 'uncommon', 9, 8, 6),
    ('ak_kit', 'AK Kit', 'rare', 10, 11, 7),
    ('resource_kit_10k', '10K Resource Kit', 'rare', 9, 9, 8),
    ('ak_full_metal', 'AK + Full Metal', 'rare', 10, 11, 9),
    ('mp5_full_metal', 'MP5 + Full Metal', 'epic', 6, 7, 10),
    ('explosive_556_256', 'Explosive 5.56 Ammo ×256', 'epic', 6, 7, 11),
    ('bradley_kit', 'Bradley Kit', 'epic', 5, 7, 12),
    ('m249_full_metal', 'M249 + Full Metal', 'legendary', 2.5, 4, 13),
    ('rockets_50', 'Rockets ×50', 'legendary', 2.5, 4, 14)
ON CONFLICT (prize_id) DO NOTHING;
