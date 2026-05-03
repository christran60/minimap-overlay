import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-2xl w-full space-y-12">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">Telemetry Hub</h1>
          <p className="text-neutral-400 font-mono text-sm">CORE Broadcast Minimap System</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* OBS Overlay Link */}
          <Link
            href="/overlays/minimap"
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all hover:bg-white/10 hover:border-white/20 hover:-translate-y-1"
          >
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold mb-1 tracking-tight">Live Overlay</h2>
                <p className="text-sm text-neutral-400">The transparent browser source for OBS integration.</p>
              </div>
            </div>
          </Link>

          {/* Mobile Calibration Link */}
          <Link
            href="/admin/calibration"
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all hover:bg-white/10 hover:border-white/20 hover:-translate-y-1"
          >
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold mb-1 tracking-tight">GPS Calibration</h2>
                <p className="text-sm text-neutral-400">Mobile panel to set real-world track boundaries.</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}