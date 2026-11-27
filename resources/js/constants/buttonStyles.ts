import type { SxProps, Theme } from '@mui/material/styles';
import { COLORS } from 'themes/tokens';

/** Secondary dialog action — transparent with dark text, so it never competes with the primary button. */
export const cancelButtonSx: SxProps<Theme> = {
    color: `${COLORS.textPrimary} !important`,
    textTransform: 'none',
    fontWeight: 600,
    bgcolor: 'transparent !important',
    background: 'none !important',
    backgroundImage: 'none !important',
    boxShadow: 'none',
    '&&:hover': {
        color: `${COLORS.textPrimary} !important`,
        bgcolor: 'rgba(0, 0, 0, 0.06) !important',
        background: 'none !important',
        backgroundImage: 'none !important',
    },
    '&:focus-visible': {
        outline: `2px solid ${COLORS.primary}`,
        outlineOffset: 2,
    },
};
