import { DARK_DRAWER_NAV, GRADIENT } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - LIST ITEM BUTTON ||============================== //

export default function ListItemButton(theme: Theme) {
    return {
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    ...theme.applyStyles('dark', {
                        color: DARK_DRAWER_NAV.color,
                        '& .MuiListItemIcon-root': {
                            color: DARK_DRAWER_NAV.iconColor,
                        },
                        '& .MuiTypography-root': {
                            color: DARK_DRAWER_NAV.color,
                        },
                    }),
                    '&.Mui-selected': {
                        ...theme.applyStyles('light', {
                            color: '#fff',
                            background: GRADIENT.primary,
                            '& .MuiListItemIcon-root': { color: '#fff' },
                            '& .MuiTypography-root': { color: '#fff' },
                        }),
                        ...theme.applyStyles('dark', {
                            background: GRADIENT.primary,
                            color: DARK_DRAWER_NAV.selectedColor,
                            '& .MuiListItemIcon-root': {
                                color: DARK_DRAWER_NAV.selectedColor,
                            },
                            '& .MuiTypography-root': {
                                color: DARK_DRAWER_NAV.selectedColor,
                            },
                        }),
                    },
                    /** Collapsed drawer: circular highlight lives on the icon, not the row */
                    '&[data-mini-nav="true"]': {
                        '&.Mui-selected': {
                            background: 'none !important',
                            backgroundColor: 'transparent !important',
                            color: 'inherit',
                        },
                    },
                },
            },
        },
    };
}
