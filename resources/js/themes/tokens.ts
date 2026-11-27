/**
 * Brand tokens. To rebrand the panel, change the colours in this file.
 */

/** Primary colour as "r, g, b", for translucent shadows and washes. */
export const PRIMARY_RGB = '37, 99, 235';

/** Primary colour ramps, lightest to darkest. */
export const PRIMARY_SHADES = {
    light: ['#EFF6FF', '#DBEAFE', '#BFDBFE', '#93C5FD', '#60A5FA', '#2563EB', '#1D4ED8', '#1E40AF', '#1E3A8A', '#172554'],
    dark: ['#17233D', '#1B2C52', '#1E3A6E', '#24498C', '#2F5FB8', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE'],
} as const;

export const COLORS = {
    primary: '#2563EB',
    background: '#F4F6F8',
    sidebar: '#FFFFFF',
    card: '#FFFFFF',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    inset: '#F1F5F9',
} as const;

export const GRADIENT = {
    primary: 'linear-gradient(115deg, #3B82F6 4.94%, #1D4ED8 95.11%)',
    primaryHover: 'linear-gradient(115deg, #2563EB 4.94%, #1E40AF 95.11%)',
} as const;

export const RADIUS = {
    cardLg: 24,
    cardMd: 18,
    button: 12,
    header: 20,
    navItem: 999,
    input: 12,
} as const;

export const SHADOW = {
    card: '0 10px 30px rgba(15, 23, 42, 0.06)',
    button: `0 4px 14px rgba(${PRIMARY_RGB}, 0.22)`,
} as const;

export const LIGHT_DRAWER_NAV = {
    color: COLORS.textSecondary,
    hoverBg: `rgba(${PRIMARY_RGB}, 0.08)`,
    selectedBg: GRADIENT.primary,
    selectedColor: '#FFFFFF',
    itemRadius: RADIUS.navItem,
    /** Collapsed drawer — circular active indicator */
    miniIconSize: 44,
} as const;

/** Dark-mode drawer nav — high contrast on charcoal sidebar. */
export const DARK_DRAWER_NAV = {
    color: 'rgba(255, 255, 255, 0.92)',
    iconColor: 'rgba(255, 255, 255, 0.75)',
    hoverBg: 'rgba(255, 255, 255, 0.08)',
    selectedColor: '#FFFFFF',
    sectionLabel: 'rgba(255, 255, 255, 0.45)',
} as const;
