// Line icons from the app designs.
const base = {
  'aria-hidden': true,
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const BackIcon = () => (
  <svg {...base}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const BellIcon = () => (
  <svg {...base}>
    <path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4" />
  </svg>
);
export const HomeIcon = () => (
  <svg {...base}>
    <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
  </svg>
);
export const ScanIcon = () => (
  <svg {...base}>
    <path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4M8 12h8" />
  </svg>
);
export const ImpactIcon = () => (
  <svg {...base}>
    <path d="M5 20v-7M12 20V5M19 20v-10" />
  </svg>
);
export const CloseIcon = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const ChevronIcon = () => (
  <svg {...base}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);
