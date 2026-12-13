
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const token = process.env.DISCORD_BOT_TOKEN;

    if (!token) {
      throw new Error("Missing Discord bot token");
    }

    const channelId = "1564717215826321438";

    const response = await fetch(
      `https://discord.com/api/v10/channels/${channelId}`,
      {
        headers: {
          Authorization: `Bot ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Discord returned HTTP ${response.status}`);
    }

    const channel = await response.json();
    const channelName =
      typeof channel.name === "string" ? channel.name : "";

    // Accept formats such as:
    // 🌐 42
    // 🌐・42
    // 🌐 players-42
    // 🌐・players-online-42

    const match = channelName.match(/🌐[^\d]{0,40}(\d+)/u);

    if (!match) {
      return NextResponse.json(
        {
          success: false,
          error: "Could not find player count in Discord channel name",
          channelName,
        },
        { status: 200 }
      );
    }

    const players = Number(match[1]);

    if (!Number.isInteger(players) || players < 0 || players > 100) {
      throw new Error("Discord player count is outside the expected range");
    }

    return NextResponse.json(
      {
        success: true,
        players,
        maxPlayers: 100,
        channelName,
        updatedAt: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Discord player count error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to retrieve player count",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
