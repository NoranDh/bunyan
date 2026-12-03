import type { SVGProps } from "react";

// The design kit draws its own simplified line icons; lucide's versions differ slightly.
export type ShellIcon = (props: SVGProps<SVGSVGElement>) => React.ReactElement;

function base(props: SVGProps<SVGSVGElement>) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    "aria-hidden": true,
    ...props,
  };
}

export const HomeIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <path d="M3 11l9-7 9 7v9H3z" />
  </svg>
);

export const PlusIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const DashboardIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <rect x="3" y="3" width="8" height="8" rx="1" />
    <rect x="13" y="3" width="8" height="5" rx="1" />
    <rect x="13" y="10" width="8" height="11" rx="1" />
    <rect x="3" y="13" width="8" height="8" rx="1" />
  </svg>
);

export const ListIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1" />
  </svg>
);

export const PackageIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" />
  </svg>
);

export const CalendarIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

export const ChatIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <path d="M4 5h16v11H9l-5 4z" />
  </svg>
);

export const SettingsIcon: ShellIcon = (props) => (
  <svg {...base(props)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
  </svg>
);

export const BellIcon: ShellIcon = (props) => (
  <svg {...base({ strokeWidth: 1.8, ...props })}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" />
  </svg>
);

const themeIcon = { strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const SunIcon: ShellIcon = (props) => (
  <svg {...base({ ...themeIcon, ...props })}>
    <path d="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
  </svg>
);

export const MoonIcon: ShellIcon = (props) => (
  <svg {...base({ ...themeIcon, ...props })}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </svg>
);

const cardIcon = { strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const WalletIcon: ShellIcon = (props) => (
  <svg {...base({ ...cardIcon, ...props })}>
    <path d="M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 7l2-3h11l1 3M16 13.5h2" />
  </svg>
);

export const FlagIcon: ShellIcon = (props) => (
  <svg {...base({ ...cardIcon, ...props })}>
    <path d="M5 21V4h11l-2 4 2 4H5" />
  </svg>
);

export const TimerIcon: ShellIcon = (props) => (
  <svg {...base({ ...cardIcon, strokeWidth: 2, ...props })}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2M9 2h6" />
  </svg>
);
