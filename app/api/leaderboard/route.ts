
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getLondonDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
  };
}

function londonMidnightUtc(year: number, month: number, day: number) {
  const target = Date.UTC(year, month - 1, day);

  // Find the UTC instant corresponding to midnight in London.
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(new Date(target));

  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  const displayedAsUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second')
  );

  const offset = displayedAsUtc - target;

  return target - offset;
}

export async function GET(request: Request) {
  const apiKey = process.env.TIP4SERV_LEADERBOARD_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Leaderboard is not configured' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || 'all';

  if (!['daily', 'month', 'all'].includes(period)) {
    return NextResponse.json(
      { error: 'Invalid leaderboard period' },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    page: '1',
    max_page: '50',
    sort: 'revenue',
  });

  if (period === 'daily') {
    const now = new Date();
    const { year, month, day } = getLondonDateParts(now);

    const start = londonMidnightUtc(year, month, day);
    const nextDay = new Date(Date.UTC(year, month - 1, day + 1));

    const end = londonMidnightUtc(
      nextDay.getUTCFullYear(),
      nextDay.getUTCMonth() + 1,
      nextDay.getUTCDate()
    ) - 1;

    params.set(
      'date_filter',
      JSON.stringify([
        Math.floor(start / 1000),
        Math.floor(end / 1000),
      ])
    );
  }

  if (period === 'month') {
    const now = new Date();
    const { year, month } = getLondonDateParts(now);

    const start = londonMidnightUtc(year, month, 1);
    const nextMonth = new Date(Date.UTC(year, month, 1));

    const end = londonMidnightUtc(
      nextMonth.getUTCFullYear(),
      nextMonth.getUTCMonth() + 1,
      1
    ) - 1;

    params.set(
      'date_filter',
      JSON.stringify([
        Math.floor(start / 1000),
        Math.floor(end / 1000),
      ])
    );
  }

  try {
    const response = await fetch(
      `https://api.tip4serv.com/v1/store/customers?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      console.error('Tip4Serv leaderboard error:', response.status);

      return NextResponse.json(
        { error: 'Unable to load leaderboard' },
        { status: 502 }
      );
    }

    const data = await response.json();

    const customers = (data.customers || []).map(
      (customer: {
        username: string;
        total_revenue: number;
        payments: number;
        avatar?: string;
      }) => ({
        username: customer.username,
        totalRevenue: customer.total_revenue,
        payments: customer.payments,
        avatar: customer.avatar || null,
      })
    );

    return NextResponse.json(
      {
        customers,
        currency: data.currency || 'GBP',
        period,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('Leaderboard request failed:', error);

    return NextResponse.json(
      { error: 'Unable to load leaderboard' },
      { status: 500 }
    );
  }
}
