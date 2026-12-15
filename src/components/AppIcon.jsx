const paths = {
  notes: (
    <>
      <path d="M6 3h9l3 3v15H6z" />
      <path d="M15 3v3h3M9 11h6M9 15h6" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 9.5l3 2.5-3 2.5M13 15h4" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.4a2.5 2.5 0 014.9.6c0 1.6-2.5 2-2.5 3.5M12 17h.01" />
    </>
  ),
  shop: (
    <>
      <path d="M3 4h2.2l2.3 10.5h10.3L20 7H6.2" />
      <circle cx="9.5" cy="19" r="1.3" />
      <circle cx="17" cy="19" r="1.3" />
    </>
  ),
  movies: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M10.2 9.2v5.6l4.6-2.8z" />
    </>
  ),
  register: (
    <>
      <circle cx="9.5" cy="8" r="3.6" />
      <path d="M3 20v-1.5a4.5 4.5 0 014.5-4.5h4a4.5 4.5 0 014.5 4.5V20M19 8v6M16 11h6" />
    </>
  ),
  dashboard: (
    <>
      <path d="M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z" />
    </>
  ),
};

export default function AppIcon({ appId, size = 24, boxed = false }) {
  const svg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[appId] || paths.help}
    </svg>
  );

  if (!boxed) return svg;
  return <span className={"app-icon app-icon--" + appId}>{svg}</span>;
}
