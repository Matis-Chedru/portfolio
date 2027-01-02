import { Flame } from 'lucide-react';

export default function SafelightOverlay({ onDeactivate }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[5] pointer-events-none transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(210, 26, 26, 0.24), rgba(52, 4, 4, 0.72) 70%, rgba(18, 0, 0, 0.88))',
          mixBlendMode: 'multiply',
        }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[6] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 25% 15%, rgba(255, 68, 42, 0.14), transparent 55%), radial-gradient(ellipse at 80% 75%, rgba(185, 18, 18, 0.16), transparent 58%)',
        }}
      />
      <div className="fixed bottom-5 right-5 z-[45] flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#240606]/95 border border-[#ff4d4d]/45 text-[#ffd9d9] shadow-2xl backdrop-blur-md">
        <span className="w-2.5 h-2.5 rounded-full bg-[#ff3b30] animate-pulse shrink-0" aria-hidden="true" />
        <span className="font-mono text-xs flex items-center gap-1.5">
          <Flame size={13} className="text-[#ff6b5a]" />
          Lampe inactinique active
        </span>
        <button
          type="button"
          onClick={onDeactivate}
          className="px-2.5 py-1 rounded-full bg-[#ff4d4d]/20 hover:bg-[#ff4d4d]/35 border border-[#ff4d4d]/50 text-[11px] font-mono text-white transition-colors cursor-pointer"
        >
          Rallumer la lumière
        </button>
      </div>
    </>
  );
}
