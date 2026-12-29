import { TerrariumToggles, ToggleKey } from '../simulation/types';

interface ToggleDeckProps {
  toggles: TerrariumToggles;
  onToggle: (key: ToggleKey) => void;
}

interface SwitchConfig {
  key: ToggleKey;
  label: string;
  onNote: string;
  offNote: string;
  activeBg: string;
  activeBorder: string;
  activeShadow: string;
  trackOn: string;
  iconBgOn: string;
}

const SWITCHES: SwitchConfig[] = [
  {
    key: 'sun',
    label: 'Warm Sun',
    onNote: 'Growing & blooming',
    offNote: 'Twilight fireflies',
    activeBg: '#FFF7D9',
    activeBorder: '#E8B74A',
    activeShadow: '#D9A132',
    trackOn: '#F3C144',
    iconBgOn: '#FDE49B',
  },
  {
    key: 'rain',
    label: 'Rain Cloud',
    onNote: 'Hydrating moss',
    offNote: 'Clear dry sky',
    activeBg: '#EBF6FC',
    activeBorder: '#79B4DA',
    activeShadow: '#5D98BF',
    trackOn: '#70B2DC',
    iconBgOn: '#CBE8F6',
  },
  {
    key: 'bees',
    label: 'Busy Bees',
    onNote: 'Spreading blooms',
    offNote: 'Quiet meadow',
    activeBg: '#FFF2DC',
    activeBorder: '#DF9F48',
    activeShadow: '#C78630',
    trackOn: '#E6A340',
    iconBgOn: '#FBE1AE',
  },
  {
    key: 'critters',
    label: 'Tiny Critters',
    onNote: 'Nibbling & hopping',
    offNote: 'Tucked away',
    activeBg: '#FCEEE8',
    activeBorder: '#D47A5A',
    activeShadow: '#B86245',
    trackOn: '#D47A5A',
    iconBgOn: '#F5CFC1',
  },
];

function SwitchIcon({ type, active }: { type: ToggleKey; active: boolean }) {
  const opacity = active ? 1 : 0.58;
  if (type === 'sun') {
    return (
      <svg viewBox="0 0 36 36" className="w-7 h-7" style={{ opacity }} aria-hidden="true">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="18"
            y1="4"
            x2="18"
            y2="7.5"
            stroke="#C78A22"
            strokeWidth="2.6"
            strokeLinecap="round"
            transform={`rotate(${deg} 18 18)`}
          />
        ))}
        <circle cx="18" cy="18" r="8.2" fill="#F8CB4C" stroke="#4A3A31" strokeWidth="2.1" />
        <circle cx="15.2" cy="17.5" r="1.2" fill="#4A3A31" />
        <circle cx="20.8" cy="17.5" r="1.2" fill="#4A3A31" />
        <path d="M16 20.5 Q18 22.3 20 20.5" fill="none" stroke="#4A3A31" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'rain') {
    return (
      <svg viewBox="0 0 36 36" className="w-7 h-7" style={{ opacity }} aria-hidden="true">
        <path
          d="M11 21 H25 A5.5 5.5 0 0 0 25 10 A7 7 0 0 0 11.5 11.2 A5 5 0 0 0 11 21 Z"
          fill="#E8F4FA"
          stroke="#4A3A31"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <line x1="13" y1="25" x2="11.5" y2="29.5" stroke="#5A9EC9" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="19" y1="25.5" x2="17.5" y2="30.5" stroke="#5A9EC9" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="25" y1="25" x2="23.5" y2="29.5" stroke="#5A9EC9" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'bees') {
    return (
      <svg viewBox="0 0 36 36" className="w-7 h-7" style={{ opacity }} aria-hidden="true">
        <ellipse cx="14.5" cy="12" rx="4.2" ry="5.5" transform="rotate(-20 14.5 12)" fill="#FFFFFF" stroke="#4A3A31" strokeWidth="1.8" />
        <ellipse cx="21" cy="12.5" rx="3.8" ry="4.8" transform="rotate(18 21 12.5)" fill="#FFFFFF" stroke="#4A3A31" strokeWidth="1.8" />
        <ellipse cx="18" cy="20.5" rx="9" ry="6.8" fill="#F7C948" stroke="#4A3A31" strokeWidth="2.1" />
        <line x1="14" y1="14.6" x2="14" y2="26.4" stroke="#4A3A31" strokeWidth="2.8" />
        <line x1="19" y1="14.2" x2="19" y2="26.8" stroke="#4A3A31" strokeWidth="2.8" />
        <circle cx="23.2" cy="19.5" r="1.25" fill="#4A3A31" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" className="w-7 h-7" style={{ opacity }} aria-hidden="true">
      {/* Cute fox face */}
      <path d="M8 15 L10 6 L16 12 Z" fill="#D47A5A" stroke="#4A3A31" strokeWidth="2" strokeLinejoin="round" />
      <path d="M28 15 L26 6 L20 12 Z" fill="#D47A5A" stroke="#4A3A31" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="18" cy="20" rx="11" ry="9.2" fill="#D47A5A" stroke="#4A3A31" strokeWidth="2.1" />
      <path d="M7.5 21 C10.5 18 14 20 18 22.5 C22 20 25.5 18 28.5 21 C27 26.8 23 29 18 29 C13 29 9 26.8 7.5 21 Z" fill="#FFF5E6" />
      <circle cx="13.8" cy="19" r="1.35" fill="#4A3A31" />
      <circle cx="22.2" cy="19" r="1.35" fill="#4A3A31" />
      <ellipse cx="18" cy="22.5" rx="1.9" ry="1.4" fill="#4A3A31" />
      <ellipse cx="11.5" cy="22.2" rx="2" ry="1.2" fill="#E99384" opacity="0.65" />
      <ellipse cx="24.5" cy="22.2" rx="2" ry="1.2" fill="#E99384" opacity="0.65" />
    </svg>
  );
}

export function ToggleDeck({ toggles, onToggle }: ToggleDeckProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 w-full max-w-[780px] mx-auto">
      {SWITCHES.map((sw) => {
        const isOn = toggles[sw.key];
        return (
          <button
            key={sw.key}
            type="button"
            role="switch"
            aria-checked={isOn}
            onClick={() => onToggle(sw.key)}
            className="toy-switch group relative flex flex-col items-start gap-2.5 rounded-[20px] p-3.5 border-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#7BA07C]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0]"
            style={{
              backgroundColor: isOn ? sw.activeBg : '#F8F2E9',
              borderColor: isOn ? sw.activeBorder : '#E2D5C5',
              boxShadow: isOn
                ? `0 4px 0 ${sw.activeShadow}, 0 8px 18px -10px rgba(74, 58, 49, 0.25)`
                : '0 4px 0 #DDD0C0, 0 6px 12px -10px rgba(74, 58, 49, 0.16)',
            }}
          >
            {/* Top row: Icon badge + tactile pill switch */}
            <div className="flex w-full items-center justify-between gap-2">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-[14px] border-[1.5px] transition-colors"
                style={{
                  backgroundColor: isOn ? sw.iconBgOn : '#EFE7DB',
                  borderColor: isOn ? 'rgba(74,58,49,0.2)' : 'rgba(74,58,49,0.1)',
                }}
              >
                <SwitchIcon type={sw.key} active={isOn} />
              </span>

              {/* Physical rocker toggle track */}
              <span
                className="relative inline-flex items-center h-6 w-11 rounded-full p-0.5 border-[1.5px] border-[#4A3A31]/25 transition-colors shrink-0"
                style={{
                  backgroundColor: isOn ? sw.trackOn : '#D7CBB9',
                }}
                aria-hidden="true"
              >
                <span
                  className="block w-[18px] h-[18px] rounded-full bg-[#FFFDF9] border border-[#4A3A31]/25 shadow-sm transition-transform duration-150"
                  style={{
                    transform: isOn ? 'translateX(19px)' : 'translateX(0px)',
                  }}
                />
              </span>
            </div>

            {/* Label & cause-effect state */}
            <div className="w-full min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[14px] font-bold text-[#4A3A31] whitespace-nowrap truncate">
                  {sw.label}
                </span>
                <span
                  className="text-[11px] font-bold tracking-wide shrink-0"
                  style={{ color: isOn ? '#4A3A31' : '#8A7668' }}
                >
                  {isOn ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11.5px] text-[#7A6558] mt-0.5 whitespace-nowrap truncate">
                {isOn ? sw.onNote : sw.offNote}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
