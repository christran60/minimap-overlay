import CircuitMap from '@/components/minimap/CircuitMap';

export default function MinimapOverlay() {
    return (
        <main className="w-screen h-screen overflow-hidden flex items-end justify-end p-12 bg-transparent">
            {/* We anchor it to the bottom-right corner for standard broadcast framing */}
            <CircuitMap />
        </main>
    );
}