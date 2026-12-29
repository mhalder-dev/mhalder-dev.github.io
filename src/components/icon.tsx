import Link from "next/link";
import type { ReactNode } from "react";

const line = (d: ReactNode) => (
  <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </g>
);

const ICONS = {
  github: (
    <path
      fill="currentColor"
      d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
    />
  ),
  linkedin: (
    <path
      fill="currentColor"
      d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
    />
  ),
  scholar: (
    <path
      fill="currentColor"
      d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"
    />
  ),
  email: line(<><rect x="2" y="4" width="20" height="16" rx="2.5" /><path d="m3 7 9 6.5L21 7" /></>),
  paper: line(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>),
  cv: line(<><rect x="4" y="2" width="16" height="20" rx="2" /><circle cx="12" cy="9" r="2.6" /><path d="M7.5 17.5c.6-2.4 2.300-3.600 4.500-3.600s3.900 1.200 4.500 3.600" /></>),
  present: line(<><path d="M2 3h20M4 3v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3M8 21l4-5 4 5" /></>),
  theme: line(<><circle cx="12" cy="12" r="9.5" /><path d="M12 2.500v19" /><path d="M12 2.500a9.500 9.500 0 0 1 0 19z" fill="currentColor" /></>),
  home: line(<path d="M3 11 12 3l9 8M5.500 9v11h13V9" />),
  back: line(<path d="m15 5-7 7 7 7" />),
  next: line(<path d="m9 5 7 7-7 7" />),
  full: line(<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />),
  close: line(<path d="m5 5 14 14M19 5 5 19" />),
  edit: line(<><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.600" /><circle cx="8" cy="17" r="2.600" /></>),
  download: line(<path d="M12 3v12M6.500 10l5.500 5.500 5.500-5.500M4 21h16" />),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export const Icon = ({ name }: { name: IconName }) => (
  <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

/** An icon with its name in a tooltip. Site paths go through the router, everything else is a plain link. */
export function IconLink({ name, label, href }: { name: IconName; label: string; href: string }) {
  const props = { className: "icon-button", "aria-label": label, "data-tip": label, children: <Icon name={name} /> };
  return href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />;
}
