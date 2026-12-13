
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const token = process.env.NITRADO_API_TOKEN;
    const serviceId = process.env.NITRADO_SERVICE_ID;

    if (!token || !serviceId) {
      throw new Error('Missing Nitrado environment variables');
    }

    const response = await fetch(
      `https://api.nitrado.net/services/${serviceId}/gameservers`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );

    const result = await response.json();

    if (!response.ok || result.status !== 'success') {
      return NextResponse.json(
        {
          success: false,
          error: result.message || 'Nitrado API request failed',
        },
        { status: response.status || 503 }
      );
    }

    const gameserver = result.data?.gameserver;

    if (!gameserver) {
      throw new Error('Nitrado returned no gameserver information');
    }

    const status = gameserver.status;

    return NextResponse.json({
      connected: status === 'started',
      status,
      game: gameserver.game_human || gameserver.game || 'Rust',
      maxPlayers: gameserver.slots ?? 100,
    });

  } catch (error) {
    console.error('Nitrado server status error:', error);

    return NextResponse.json(
      {
        connected: false,
        status: 'unknown',
        game: 'Rust',
        maxPlayers: 100,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 503 }
    );
  }
}
