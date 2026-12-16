import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Wind } from 'lucide-react';

const MODES = [
  { id: 'calm', label: 'Daily Calm (4-4-6)', inhale: 4, hold: 4, exhale: 6 },
  { id: 'sleep', label: 'Deep Sleep (4-7-8)', inhale: 4, hold: 7, exhale: 8 },
  { id: 'prenatal', label: 'Prenatal Gentle (4-2-4)', inhale: 4, hold: 2, exhale: 4 }
];

export default function MeditationTimer() {
  const [modeId, setModeId] = useState('calm');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const mode = MODES.find((m) => m.id === modeId) || MODES[0];
  const cycleLen = mode.inhale + mode.hold + mode.exhale;
  const pos = elapsed % cycleLen;

  let phase = 'Inhale Gently';
  let countdown = mode.inhale - pos;
  let scale = 'scale-105';
  if (pos >= mode.inhale && pos < mode.inhale + mode.hold) {
    phase = 'Soft Hold';
    countdown = mode.inhale + mode.hold - pos;
    scale = 'scale-110';
  } else if (pos >= mode.inhale + mode.hold) {
    phase = 'Slow Exhale';
    countdown = cycleLen - pos;
    scale = 'scale-95';
  }

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setElapsed((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  return (
    <div className="rounded-3xl border border-[#E5D5B8] bg-gradient-to-br from-white via-[#FFFDF9] to-[#F7F1FA] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3E8FA] text-[#4A235A]">
            <Wind className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-xl font-bold text-[#1F1926] leading-tight">Guided Prana Breath Timer</h3>
            <p className="text-xs text-[#5E5468]">Interactive grounding companion between live classes</p>
          </div>
        </div>
        <span className="rounded-full bg-[#FCF8EC] border border-[#EBD493] px-3 py-1 text-xs font-semibold text-[#8E6418]">
          {mins}:{secs}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setModeId(m.id);
              setElapsed(0);
              setRunning(false);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition border ${
              modeId === m.id
                ? 'bg-[#4A235A] text-white border-[#4A235A]'
                : 'bg-white text-[#433A4D] border-[#E4D9C8] hover:border-[#4A235A]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center py-4">
        <div
          className={`flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-[#B58222]/50 bg-gradient-to-br from-[#F7F1FA] to-[#FCF8EC] shadow-inner transition-transform duration-1000 ${
            running ? scale : 'scale-100'
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[#4A235A]">
            {running ? phase : 'Ready'}
          </span>
          <span className="mt-1 text-3xl font-bold text-[#1F1926]">
            {running ? `${countdown}s` : 'Om'}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4A235A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#3A1B47] transition"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : 'Start Session'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setElapsed(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD3C0] bg-white px-4 py-2.5 text-sm font-semibold text-[#433A4D] hover:bg-[#FAF8F4]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
