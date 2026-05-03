'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase'; // Adjust this path if needed
interface Player {
    player_id: string;
    lat: number;
    lon: number;
    heading: number;
    speed: number;
    updated_at?: string;
}

const isPlayer = (value: unknown): value is Player => {
    if (!value || typeof value !== 'object') return false;
    const record = value as Record<string, unknown>;
    return typeof record.player_id === 'string';
};
// Default fallback bounds to prevent math errors before calibration loads
const DEFAULT_BOUNDS = { min_lon: 0, max_lat: 0, max_lon: 1, min_lat: 1 };

export default function CircuitMap() {
    const [bounds, setBounds] = useState(DEFAULT_BOUNDS);
    const [players, setPlayers] = useState<Record<string, Player>>({});
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // 1. Fetch initial state
        const fetchInitialData = async () => {
            // Get map bounds
            const { data: boundData } = await supabase.from('map_calibration').select('*').eq('id', 1).single();
            if (boundData) setBounds(boundData as any);

            // Get initial player positions
            const { data: playerData } = await supabase.from('player_telemetry').select('*');

            // Explicitly set this to expect the Player interface
            const playerMap: Record<string, Player> = {};

            // Cast the untyped Supabase data to our Player array
            (playerData as Player[])?.forEach((p) => {
                playerMap[p.player_id] = p;
            });

            setPlayers(playerMap);
            setIsLoaded(true);
        };

        fetchInitialData();

        // 2. Subscribe to Realtime Updates
        const channel = supabase.channel('minimap_updates')
            // Listen for players moving
            .on('postgres_changes', { event: '*', schema: 'public', table: 'player_telemetry' }, (payload) => {
                const newPlayer = payload.new;
                if (isPlayer(newPlayer)) {
                    setPlayers(prev => ({ ...prev, [newPlayer.player_id]: newPlayer }));
                }
            })
            // Listen for admin calibration changes
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'map_calibration' }, (payload) => {
                if (payload.new) setBounds(payload.new as any);
            })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, []);

    // The Math: Convert GPS to CSS Percentages
    const getPixelPosition = (lat: number, lon: number) => {
        // Prevent division by zero if bounds are identical/empty
        if (bounds.max_lon === bounds.min_lon || bounds.max_lat === bounds.min_lat) {
            return { left: '50%', top: '50%' };
        }

        const xPercent = (lon - bounds.min_lon) / (bounds.max_lon - bounds.min_lon);
        const yPercent = (bounds.max_lat - lat) / (bounds.max_lat - bounds.min_lat); // Inverted Y

        return {
            left: `${Math.max(0, Math.min(100, xPercent * 100))}%`,
            top: `${Math.max(0, Math.min(100, yPercent * 100))}%`,
        };
    };

    if (!isLoaded) return null; // Don't render until data is ready

    return (
        <div className="relative w-[200px] h-[150px] rounded-4xl overflow-hidden border-[6px] border-white/20 bg-black/40 backdrop-blur-2xl shadow-[0_0_40px_rgba(0,0,0,0.8)]">

            {/* TRACK IMAGE PLACEHOLDER 
        Drop your custom SVG/PNG track in the public folder and uncomment this
      */}
            {/* <img 
        src="/track-layout.svg" 
        alt="Track Layout" 
        className="absolute inset-0 w-full h-full object-contain opacity-80"
      /> */}

            {/* Render Players */}
            {Object.values(players).map((player) => {
                const position = getPixelPosition(player.lat, player.lon);

                return (
                    <div
                        key={player.player_id}
                        className="absolute w-10 h-10 -ml-5 -mt-5 rounded-full border-[3px] border-white shadow-[0_0_15px_rgba(255,255,255,0.6)] flex items-center justify-center transition-all duration-700 ease-linear"
                        style={{
                            left: position.left,
                            top: position.top,
                            backgroundColor: '#10b981', // Emerald green default
                        }}
                    >
                        {/* Player Initials or Avatar */}
                        <span className="text-white font-bold text-lg drop-shadow-md">
                            {player.player_id.charAt(0).toUpperCase()}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}