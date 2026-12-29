import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MoodBadge } from './components/MoodBadge';
import { TerrariumJar } from './components/TerrariumJar';
import { ToggleDeck } from './components/ToggleDeck';
import { DEFAULT_TOGGLES } from './simulation/constants';
import { TerrariumEngine } from './simulation/engine';
import { SoundEngine } from './simulation/sound';
import { EcosystemSnapshot, TerrariumToggles, ToggleKey } from './simulation/types';

export default function App() {
  const [toggles, setToggles] = useState<TerrariumToggles>(DEFAULT_TOGGLES);
  const [muted, setMuted] = useState(false);

  const soundRef = useRef<SoundEngine | null>(null);
  const engineRef = useRef<TerrariumEngine | null>(null);

  if (!soundRef.current) {
    soundRef.current = new SoundEngine();
  }
  if (!engineRef.current) {
    engineRef.current = new TerrariumEngine(DEFAULT_TOGGLES, soundRef.current);
  }

  const [snapshot, setSnapshot] = useState<EcosystemSnapshot>(() =>
    engineRef.current!.getSnapshot()
  );

  // Poll lightweight snapshot for React HUD (keeps 60fps canvas completely decoupled)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (engineRef.current) {
        setSnapshot(engineRef.current.getSnapshot());
      }
    }, 220);
    return () => window.clearInterval(id);
  }, []);

  // Clean up audio context on unmount
  useEffect(() => {
    const sound = soundRef.current;
    return () => {
      sound?.dispose();
    };
  }, []);

  const handleToggle = (key: ToggleKey) => {
    const nextValue = !toggles[key];
    const next: TerrariumToggles = { ...toggles, [key]: nextValue };
    setToggles(next);
    soundRef.current?.playTogglePop(nextValue);
    engineRef.current?.setToggles(next);
    if (engineRef.current) {
      setSnapshot(engineRef.current.getSnapshot());
    }
  };

  const handleReset = () => {
    setToggles(DEFAULT_TOGGLES);
    engineRef.current?.reset(DEFAULT_TOGGLES, true);
    if (engineRef.current) {
      setSnapshot(engineRef.current.getSnapshot());
    }
  };

  const handleMute = () => {
    const next = !muted;
    setMuted(next);
    soundRef.current?.unlock();
    soundRef.current?.setMuted(next);
    if (!next) {
      soundRef.current?.playTogglePop(true);
    }
  };

  const moisturePct = Math.round(snapshot.moisture * 100);

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between px-4 py-4 sm:px-6 sm:py-5">
      {/* Quiet storybook header */}
      <header className="w-full max-w-[900px] mx-auto flex items-center justify-between gap-4">
        <h1 className="font-display text-[22px] sm:text-[26px] font-bold tracking-tight text-[#4A3A31] whitespace-nowrap shrink-0">
          Pocket Terrarium
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            aria-pressed={muted}
            className="toy-button inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFFDF9] border-2 border-[#E5D9CA] text-[#5C493D] hover:bg-[#F5EFE6] shadow-[0_2px_0_#E5D9CA] cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#7BA07C]/60"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="toy-button inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-[#FFFDF9] border-2 border-[#E5D9CA] text-[13px] font-semibold text-[#5C493D] hover:bg-[#F5EFE6] shadow-[0_2px_0_#E5D9CA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#7BA07C]/60"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Jar</span>
          </button>
        </div>
      </header>

      {/* Main interactive stage */}
      <main className="w-full max-w-[900px] mx-auto flex-1 flex flex-col items-center justify-center gap-2 sm:gap-3 py-2 sm:py-3">
        <MoodBadge mood={snapshot.mood} />

        <div className="w-full flex flex-col items-center">
          <TerrariumJar engine={engineRef.current} />
          <p className="text-[12px] text-[#8A7567] mt-0.5 text-center select-none">
            Tap the critters, flowers, or cork lid for a tiny surprise
          </p>
        </div>

        {/* Chunky tactile ecosystem toggle switches */}
        <section aria-label="Ecosystem controls" className="w-full mt-2 sm:mt-3">
          <ToggleDeck toggles={toggles} onToggle={handleToggle} />
        </section>

        {/* Quiet inline unboxed ecosystem snapshot */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 mt-2 text-[12.5px] font-medium text-[#7A6558] tabular-nums"
          aria-label="Live ecosystem counts"
        >
          <span className="inline-flex items-center gap-2">
            <span>Soil Moisture</span>
            <span className="relative inline-block w-16 h-2 rounded-full bg-[#E8DDD0] overflow-hidden align-middle">
              <span
                className="block h-full rounded-full transition-[width,background-color] duration-300"
                style={{
                  width: `${moisturePct}%`,
                  backgroundColor:
                    moisturePct > 80 ? '#5A9EC9' : moisturePct < 26 ? '#D48A5A' : '#7BA07C',
                }}
              />
            </span>
            <span className="text-[#4A3A31] font-semibold w-8 text-right">{moisturePct}%</span>
          </span>
          <span aria-hidden="true" className="text-[#CFC0AE]">·</span>
          <span>
            <strong className="font-semibold text-[#4A3A31]">{snapshot.flowerCount}</strong> Blooms
          </span>
          <span aria-hidden="true" className="text-[#CFC0AE]">·</span>
          <span>
            <strong className="font-semibold text-[#4A3A31]">{snapshot.mushroomCount}</strong> Mushrooms
          </span>
          <span aria-hidden="true" className="text-[#CFC0AE]">·</span>
          <span>
            <strong className="font-semibold text-[#4A3A31]">{snapshot.berryCount}</strong> Berries
          </span>
        </div>
      </main>
    </div>
  );
}
