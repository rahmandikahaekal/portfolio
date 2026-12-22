const paths = {
  play: 'M5 3.5v9l7.5-4.5z', pause: 'M4.5 3.5h2.5v9H4.5z M9 3.5h2.5v9H9z',
  prev: 'M12 3.5v9L5.5 8z M4 3.5v9', next: 'M4 3.5v9L10.5 8z M12 3.5v9',
  volume: 'M2.5 6h2.5L8.5 3v10L5 10H2.5z M11 5.5a3.5 3.5 0 0 1 0 5', mute: 'M2.5 6h2.5L8.5 3v10L5 10H2.5z M11 6l3.5 4 M14.5 6 11 10',
  shuffle: 'M2 4.5h2.5l6 7H14 M2 11.5h2.5l1.8-2.1 M9 6.6l1.5-2.1H14 M12.2 2.7 14 4.5l-1.8 1.8 M12.2 9.7 14 11.5l-1.8 1.8',
  repeat: 'M3 8V6.5a2 2 0 0 1 2-2h8 M11 2.5l2 2-2 2 M13 8v1.5a2 2 0 0 1-2 2H3 M5 13.5l-2-2 2-2',
  video: 'M2 4h12v8H2z M6.8 6.2v3.6L10 8z', compass: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M10.5 5.5 9.2 9.2 5.5 10.5l1.3-3.7z',
  list: 'M2 4h8 M2 8h8 M2 12h5 M13 11.500V5l2 1 M11.500 13.500a1.500 1.500 0 1 0 0-.01',
  close: 'M4 4l8 8 M12 4l-8 8', external: 'M9 3h4v4 M13 3 7.5 8.5 M11 9.500V13H3V5h3.500',
  brush: 'M13.500 2.500 7.500 8.500 M5.500 9a2 2 0 0 1 2 2c0 1.700-1.700 2.500-4.500 2.500 1-1 .500-2.500 1-3.300a2 2 0 0 1 1.500-1.200z',
  image: 'M2.500 3h11v10h-11z M2.500 11l3.500-3.500 3 3 2-2 2.500 2.500 M10.500 6h.01',
  sun: 'M8 10.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z M8 1.500v1.500 M8 13v1.500 M1.500 8H3 M13 8h1.500 M3.400 3.400l1.100 1.100 M11.500 11.500l1.100 1.100 M12.600 3.400l-1.100 1.100 M4.500 11.500l-1.100 1.100',
  widgets: 'M2.500 2.500h4.500v4.500H2.500z M9 2.500h4.500v4.500H9z M2.500 9h4.500v4.500H2.500z M9 9h4.500v4.500H9z',
  info: 'M8 14.500a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13z M8 7.500v3.500 M8 5v.01',
};
export type IconName = keyof typeof paths;
export function Icon({ name, size = 14, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  return <svg viewBox="0 0 16 16" width={size} height={size} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={paths[name]} /></svg>;
}
