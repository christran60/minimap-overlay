'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase'; // Adjust path if your lib folder is elsewhere

export default function CalibrationAdmin() {
    const [status, setStatus] = useState('Waiting for input...');
    const [bounds, setBounds] = useState({
        min_lon: null as number | null, // Top-Left X
        max_lat: null as number | null, // Top-Left Y
        max_lon: null as number | null, // Bottom-Right X
        min_lat: null as number | null, // Bottom-Right Y
    });

    // Fetch existing calibration on load
    useEffect(() => {
        async function loadBounds() {
            const { data, error } = await supabase
                .from('map_calibration')
                .select('*')
                .eq('id', 1)
                .single();

            if (data) {
                setBounds({
                    min_lon: data.min_lon,
                    max_lat: data.max_lat,
                    max_lon: data.max_lon,
                    min_lat: data.min_lat,
                });
                setStatus('Loaded existing bounds.');
            }
        }
        loadBounds();
    }, []);

    const captureLocation = (isTopLeft: boolean) => {
        if (!navigator.geolocation) {
            setStatus('Geolocation is not supported by your browser.');
            return;
        }

        setStatus('Fetching GPS...');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;

                if (isTopLeft) {
                    setBounds(prev => ({ ...prev, max_lat: latitude, min_lon: longitude }));
                    setStatus(`Top-Left captured: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
                } else {
                    setBounds(prev => ({ ...prev, min_lat: latitude, max_lon: longitude }));
                    setStatus(`Bottom-Right captured: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
                }
            },
            (error) => {
                setStatus(`Error: ${error.message}`);
            },
            { enableHighAccuracy: true } // Crucial for getting exact car positioning
        );
    };

    const saveToSupabase = async () => {
        setStatus('Saving to database...');
        const { error } = await supabase
            .from('map_calibration')
            .upsert({
                id: 1, // Always update the same single row
                min_lon: bounds.min_lon,
                max_lat: bounds.max_lat,
                max_lon: bounds.max_lon,
                min_lat: bounds.min_lat,
                updated_at: new Date().toISOString(),
            });

        if (error) {
            setStatus(`Save failed: ${error.message}`);
        } else {
            setStatus('Calibration saved successfully! Map is scaled.');
        }
    };

    return (
        <main className="min-h-screen bg-neutral-950 text-white p-6 font-sans">
            <div className="max-w-md mx-auto space-y-8 mt-10">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Map Calibration</h1>
                    <p className="text-neutral-400 text-sm">Drive to the corners of your route and capture the coordinates to scale the broadcast UI.</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-sm font-mono text-emerald-400 break-words">
                    &gt; {status}
                </div>

                <div className="space-y-4">
                    <button
                        onClick={() => captureLocation(true)}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg transition-colors"
                    >
                        1. Capture Top-Left
                    </button>

                    <div className="grid grid-cols-2 gap-4 text-xs text-neutral-400 font-mono bg-neutral-900 p-3 rounded-xl border border-neutral-800">
                        <div>Lat: {bounds.max_lat || '---'}</div>
                        <div>Lon: {bounds.min_lon || '---'}</div>
                    </div>

                    <button
                        onClick={() => captureLocation(false)}
                        className="w-full py-4 bg-orange-600 hover:bg-orange-500 rounded-xl font-bold text-lg transition-colors"
                    >
                        2. Capture Bottom-Right
                    </button>

                    <div className="grid grid-cols-2 gap-4 text-xs text-neutral-400 font-mono bg-neutral-900 p-3 rounded-xl border border-neutral-800">
                        <div>Lat: {bounds.min_lat || '---'}</div>
                        <div>Lon: {bounds.max_lon || '---'}</div>
                    </div>
                </div>

                <button
                    onClick={saveToSupabase}
                    className="w-full py-5 bg-white text-black hover:bg-neutral-200 rounded-xl font-bold text-xl mt-8 transition-colors"
                >
                    Save & Update Broadcast
                </button>
            </div>
        </main>
    );
}