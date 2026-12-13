
CREATE TABLE IF NOT EXISTS public.tip4serv_events (
    request_id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    payment_id TEXT,
    processing_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (processing_status IN ('pending', 'processed', 'failed')),
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    error_message TEXT
);

CREATE TABLE IF NOT EXISTS public.tip4serv_payments (
    payment_id TEXT PRIMARY KEY,
    customer_key TEXT NOT NULL,
    display_name TEXT,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    currency CHAR(3) NOT NULL,
    payment_status TEXT NOT NULL
        CHECK (payment_status IN ('paid', 'refunded')),
    paid_at TIMESTAMPTZ NOT NULL,
    refunded_at TIMESTAMPTZ,
    mode TEXT NOT NULL DEFAULT 'live',
    campaign_eligible BOOLEAN NOT NULL DEFAULT FALSE,
    display_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tip4serv_customer
ON public.tip4serv_payments (customer_key);

CREATE INDEX IF NOT EXISTS idx_tip4serv_paid_at
ON public.tip4serv_payments (paid_at);

CREATE INDEX IF NOT EXISTS idx_tip4serv_status
ON public.tip4serv_payments (payment_status);
