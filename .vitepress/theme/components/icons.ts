// Stroke icons from the STA design (24×24 grid), the same paths as the
// marketing site's `components/landing/icons.tsx`. Static, trusted markup:
// rendered with `v-html` inside an <svg>.
export const iconPaths = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  users:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.7 2.6 3 5.2"/>',
  calendar:
    '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  repeat:
    '<path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  freeze: '<path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11"/>',
} as const;
