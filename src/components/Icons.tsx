const P = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const HomeIcon = () => (<svg {...P}><path d="M4 11l8-7 8 7v9H4z" /></svg>);
export const GridIcon = () => (<svg {...P}><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></svg>);
export const DownloadIcon = () => (<svg {...P}><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" /></svg>);
export const HeartIcon = ({ filled = false }: { filled?: boolean }) => (<svg {...P} fill={filled ? 'currentColor' : 'none'}><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" /></svg>);
export const UserIcon = () => (<svg {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></svg>);
export const SearchIcon = () => (<svg {...P}><circle cx="11" cy="11" r="6" /><path d="M20 20l-4-4" /></svg>);
export const BackIcon = () => (<svg {...P}><path d="M15 5l-7 7 7 7" /></svg>);
export const CloseIcon = () => (<svg {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>);
