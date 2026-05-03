// app/api/webhook/owntracks/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase'; // Adjust path if needed

export async function POST(request: Request) {
  try {
    const data = await request.json();

    // Filter out battery pings or network status updates
    if (data._type !== 'location') {
      return NextResponse.json([], { status: 200 }); 
    }

    // OwnTracks sends a "topic" string (e.g., "owntracks/jason/iphone")
    // We can extract the username from this string to use as the player_id
    const parts = data.topic ? data.topic.split('/') : [];
    const playerId = parts.length > 1 ? parts[1] : 'unknown_driver';

    // Convert Velocity (km/h) to Speed (mph)
    const speedKmh = data.vel || 0;
    const speedMph = Math.round(speedKmh * 0.621371);

    // Push the clean data to Supabase
    const { error } = await supabase
      .from('player_telemetry')
      .upsert({
        player_id: playerId,
        lat: data.lat,
        lon: data.lon,
        heading: data.cog || 0, // Course over ground (heading)
        speed: speedMph,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Database Error:', error.message);
      return NextResponse.json({ error: 'Failed to write to database' }, { status: 500 });
    }

    // OwnTracks strictly requires an empty JSON array on a successful POST
    return NextResponse.json([], { status: 200 });

  } catch (error) {
    console.error('Webhook parsing error:', error);
    return NextResponse.json({ error: 'Bad Request' }, { status: 400 });
  }
}