
import { NextResponse } from "next/server";
import { getDatabase } from "@netlify/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TIME_ZONE = "Europe/London";

// Competition dates: 7–31 December 2026, UK time.
const CAMPAIGN_START = "2026-12-07T00:00:00.000Z";
const CAMPAIGN_END_EXCLUSIVE = "2027-01-01T00:00:00.000Z";

type LeaderboardRow = {
  username: string;
  total_revenue: string | number;
  payments: number;
};

export async function GET() {
  if (process.env.CHRISTMAS_SHOWDOWN_ENABLED !== "true") {
    return NextResponse.json(
      {
        enabled: false,
        status: "under_review",
        message: "The RR1 Christmas Showdown is not open yet.",
        campaign: {
          prize: 500,
          currency: "GBP",
          startDate: "2026-12-07",
          endDate: "2026-12-31",
          timeZone: TIME_ZONE,
          ranking: "highest_eligible_net_spend",
        },
        customers: [],
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }

  const db = getDatabase();
  const client = await db.pool.connect();

  try {
    const result = await client.query<LeaderboardRow>(
      `
      SELECT
        MAX(display_name) AS username,
        SUM(amount)::numeric(12, 2) AS total_revenue,
        COUNT(*)::int AS payments
      FROM public.tip4serv_payments
      WHERE payment_status = 'paid'
        AND mode = 'live'
        AND currency = 'GBP'
        AND campaign_eligible = TRUE
        AND display_opt_in = TRUE
        AND display_name IS NOT NULL
        AND BTRIM(display_name) <> ''
        AND paid_at >= $1::timestamptz
        AND paid_at < $2::timestamptz
      GROUP BY customer_key
      ORDER BY
        SUM(amount) DESC,
        COUNT(*) DESC,
        MAX(display_name) ASC
      LIMIT 50
      `,
      [CAMPAIGN_START, CAMPAIGN_END_EXCLUSIVE]
    );

    const customers = result.rows.map((row: LeaderboardRow) => ({
      username: row.username,
      totalRevenue: Number(row.total_revenue),
      payments: Number(row.payments),
      avatar: null,
    }));

    return NextResponse.json(
      {
        enabled: true,
        status: "active",
        campaign: {
          prize: 500,
          currency: "GBP",
          startDate: "2026-12-07",
          endDate: "2026-12-31",
          timeZone: TIME_ZONE,
          ranking: "highest_eligible_net_spend",
        },
        customers,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error(
      "Christmas Showdown database error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      {
        enabled: true,
        error: "Unable to load Christmas Showdown leaderboard",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } finally {
    client.release();
  }
}
