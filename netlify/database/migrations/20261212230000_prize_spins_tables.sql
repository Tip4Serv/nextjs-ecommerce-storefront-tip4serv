
-- RustySpoons Prize Spins
-- Initial Prize Spins tables and prize configuration.
-- Does not modify existing Tip4Serv tables.

-- 1. Prize Spins configuration
CREATE TABLE IF NOT EXISTS public.prize_spin_config (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    wipe_anchor TIMESTAMPTZ NOT NULL,
    wipe_interval_days INTEGER NOT NULL CHECK (wipe_interval_days = 14),
    spins_per_wipe_boosted INTEGER NOT NULL DEFAULT 2
        CHECK (spins_per_wipe_boosted = 2),
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.prize_spin_config (
    id,
    wipe_anchor,
    wipe_interval_days,
    spins_per_wipe_boosted
)
VALUES (
    1,
    '2026-12-17 19:00:00+00',
    14,
    2
)
ON CONFLICT (id) DO NOTHING;


-- 2. Prize catalogue and odds
CREATE TABLE IF NOT EXISTS public.prize_spin_prizes (
    prize_id TEXT PRIMARY KEY,
    prize_name TEXT NOT NULL,
    rarity TEXT NOT NULL CHECK (
        rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')
    ),
    standard_odds NUMERIC(6,4) NOT NULL CHECK (
        standard_odds >= 0 AND standard_odds <= 100
    ),
    boosted_odds NUMERIC(6,4) NOT NULL CHECK (
        boosted_odds >= 0 AND boosted_odds <= 100
    ),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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


-- 3. Verified Prize Spins purchases
CREATE TABLE IF NOT EXISTS public.prize_spin_purchases (
    payment_id TEXT PRIMARY KEY,
    customer_key TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    payment_status TEXT NOT NULL DEFAULT 'paid'
        CHECK (payment_status IN ('paid', 'refunded')),
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    refunded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prize_spin_purchases_customer
ON public.prize_spin_purchases (customer_key);


-- 4. Individual spin results
CREATE TABLE IF NOT EXISTS public.prize_spin_results (
    spin_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_key TEXT NOT NULL,
    prize_id TEXT NOT NULL REFERENCES public.prize_spin_prizes(prize_id),
    payment_id TEXT REFERENCES public.prize_spin_purchases(payment_id),
    wipe_started_at TIMESTAMPTZ NOT NULL,
    odds_type TEXT NOT NULL CHECK (odds_type IN ('boosted', 'standard')),
    odds_used NUMERIC(6,4) NOT NULL,
    spin_number_in_wipe INTEGER NOT NULL CHECK (spin_number_in_wipe > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prize_spin_results_customer_wipe
ON public.prize_spin_results (customer_key, wipe_started_at);

CREATE INDEX IF NOT EXISTS idx_prize_spin_results_created
ON public.prize_spin_results (created_at);


-- 5. Prize delivery tracking
CREATE TABLE IF NOT EXISTS public.prize_spin_deliveries (
    delivery_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spin_id UUID NOT NULL UNIQUE
        REFERENCES public.prize_spin_results(spin_id),
    customer_key TEXT NOT NULL,
    prize_id TEXT NOT NULL REFERENCES public.prize_spin_prizes(prize_id),
    delivery_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (
            delivery_status IN ('pending', 'processing', 'delivered', 'failed')
        ),
    external_delivery_id TEXT,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    delivered_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_prize_spin_deliveries_status
ON public.prize_spin_deliveries (delivery_status);

CREATE INDEX IF NOT EXISTS idx_prize_spin_deliveries_customer
ON public.prize_spin_deliveries (customer_key);


-- 6. Verify the prize odds total 100% for both schedules.
DO $$
BEGIN
    IF (
        SELECT ROUND(SUM(standard_odds), 4)
        FROM public.prize_spin_prizes
    ) <> 100 THEN
        RAISE EXCEPTION 'Standard prize odds must total 100%%';
    END IF;

    IF (
        SELECT ROUND(SUM(boosted_odds), 4)
        FROM public.prize_spin_prizes
    ) <> 100 THEN
        RAISE EXCEPTION 'Boosted prize odds must total 100%%';
    END IF;
END $$;
