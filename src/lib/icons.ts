import { ICONS, type IconName } from './schema';

// The same SVG icons the template uses (white on the slate tile).
const sources = import.meta.glob('/templates/shared/icons/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export const ICON_SVG = Object.fromEntries(ICONS.map((n) => [n, sources[`/templates/shared/icons/${n}.svg`] ?? ''])) as Record<IconName, string>;

export const ICON_LABELS: Record<IconName, string> = {
  briefcase: 'Koffer',
  graduation: 'Doktorhut',
  notes: 'Notizen',
  language: 'Sprechblase',
  star: 'Stern',
  heart: 'Herz',
  code: 'Code',
  chart: 'Balken',
};
