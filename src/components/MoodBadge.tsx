import { MoodId, MoodInfo } from '../simulation/types';

interface MoodBadgeProps {
  mood: MoodInfo;
}

const MOOD_STYLES: Record<MoodId, { faceBg: string; cheek: string; accent: string }> = {
  thriving: { faceBg: '#FCE59B', cheek: '#F09A89', accent: '#5A8562' },
  balanced: { faceBg: '#D4E6C9', cheek: '#EC9D90', accent: '#5A8562' },
  sleepy: { faceBg: '#CBD5F0', cheek: '#D9A7BA', accent: '#4C5B87' },
  soggy: { faceBg: '#C8E1EE', cheek: '#9FBED6', accent: '#4C7E9E' },
  thirsty: { faceBg: '#EFD4B7', cheek: '#E59F85', accent: '#9E6846' },
  overgrown: { faceBg: '#CBE1BA', cheek: '#E69C8E', accent: '#4D7B52' },
  hungry: { faceBg: '#F4CEBE', cheek: '#E58F84', accent: '#B45E48' },
};

function KawaiiMoodFace({ id }: { id: MoodId }) {
  const s = MOOD_STYLES[id];
  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r="17"
        fill={s.faceBg}
        stroke="#4A3A31"
        strokeWidth="2.2"
      />
      {/* Rosy cheeks */}
      <ellipse cx="11.5" cy="23.5" rx="3.2" ry="1.9" fill={s.cheek} opacity="0.65" />
      <ellipse cx="28.5" cy="23.5" rx="3.2" ry="1.9" fill={s.cheek} opacity="0.65" />

      {id === 'thriving' && (
        <>
          <path d="M11.5 18 Q14.2 14.2 16.9 18" fill="none" stroke="#4A3A31" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M23.1 18 Q25.8 14.2 28.5 18" fill="none" stroke="#4A3A31" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M15.5 23.5 Q20 28.5 24.5 23.5" fill="none" stroke="#4A3A31" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {id === 'balanced' && (
        <>
          <circle cx="14.2" cy="18.2" r="2.1" fill="#4A3A31" />
          <circle cx="25.8" cy="18.2" r="2.1" fill="#4A3A31" />
          <path d="M16 24 Q20 26.8 24 24" fill="none" stroke="#4A3A31" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {id === 'sleepy' && (
        <>
          <path d="M11.5 18.5 Q14.2 21 16.9 18.5" fill="none" stroke="#4A3A31" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M23.1 18.5 Q25.8 21 28.5 18.5" fill="none" stroke="#4A3A31" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="20" cy="25" rx="2.3" ry="1.8" fill="#4A3A31" />
          <path d="M29 10 L33.5 10 L29 14.2 L33.5 14.2" fill="none" stroke="#4C5B87" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {id === 'soggy' && (
        <>
          <circle cx="14.2" cy="18.5" r="2" fill="#4A3A31" />
          <circle cx="25.8" cy="18.5" r="2" fill="#4A3A31" />
          <path d="M14.5 25.5 Q17.2 23.2 20 25.5 Q22.8 27.8 25.5 25.5" fill="none" stroke="#4A3A31" strokeWidth="2" strokeLinecap="round" />
          <path d="M31.5 10 Q34 14 31.5 16.5 Q29 14 31.5 10 Z" fill="#6BB1DA" stroke="#4A3A31" strokeWidth="1.3" />
        </>
      )}

      {id === 'thirsty' && (
        <>
          <circle cx="14.2" cy="18.2" r="2" fill="#4A3A31" />
          <circle cx="25.8" cy="18.2" r="2" fill="#4A3A31" />
          <path d="M16 26 Q20 22.8 24 26" fill="none" stroke="#4A3A31" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {id === 'overgrown' && (
        <>
          <circle cx="14.2" cy="18.2" r="2.2" fill="#4A3A31" />
          <circle cx="25.8" cy="18.2" r="2.2" fill="#4A3A31" />
          <path d="M16.5 24.5 Q20 26.8 23.5 24.5" fill="none" stroke="#4A3A31" strokeWidth="2" strokeLinecap="round" />
          {/* Little sprout leaf on head */}
          <path d="M20 4 C20 1 25.5 0.5 26 4.5 C22.5 5.5 20.5 5 20 4 Z" fill="#7BA07C" stroke="#4A3A31" strokeWidth="1.3" />
          <path d="M20 4 C19.5 1 14 1.5 14 5 C17 5.6 19.2 5 20 4 Z" fill="#9CC08F" stroke="#4A3A31" strokeWidth="1.3" />
        </>
      )}

      {id === 'hungry' && (
        <>
          <circle cx="14.2" cy="18" r="2.1" fill="#4A3A31" />
          <circle cx="25.8" cy="18" r="2.1" fill="#4A3A31" />
          <circle cx="20" cy="25" r="2.4" fill="none" stroke="#4A3A31" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

export function MoodBadge({ mood }: MoodBadgeProps) {
  const accent = MOOD_STYLES[mood.id].accent;

  return (
    <div
      key={mood.id}
      className="animate-mood-pop inline-flex items-center gap-3 rounded-2xl bg-[#FFFDF9] px-4 py-2 border-2 border-[#E5D9CA] shadow-[0_3px_0_#E5D9CA]"
      aria-live="polite"
    >
      <KawaiiMoodFace id={mood.id} />
      <div className="text-left leading-tight">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#7A6558]">Jar Mood</span>
          <span aria-hidden="true" className="text-[#C8B8A6]">·</span>
          <span className="text-sm font-bold" style={{ color: accent }}>
            {mood.label}
          </span>
        </div>
        <p className="text-xs text-[#7A6558] mt-0.5 max-w-[230px] sm:max-w-none truncate">
          {mood.note}
        </p>
      </div>
    </div>
  );
}
