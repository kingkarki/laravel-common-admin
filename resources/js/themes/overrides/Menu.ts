import { COLORS, PRIMARY_RGB } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - MENU (DROPDOWN) ||============================== //

export default function Menu(theme: Theme) {
    return {
        MuiMenu: {
            styleOverrides: {
                paper: {
                    background: COLORS.card,
                    color: COLORS.textPrimary,
                    border: `1px solid ${COLORS.border}`,
                    boxShadow: theme.vars.customShadows.z1,
                    '& .MuiMenuItem-root': {
                        color: COLORS.textPrimary,
                        '&:hover': {
                            backgroundColor: `rgba(${PRIMARY_RGB}, 0.06)`,
                        },
                        '&.Mui-selected': {
                            backgroundColor: `rgba(${PRIMARY_RGB}, 0.12)`,
                            '&:hover': {
                                backgroundColor: `rgba(${PRIMARY_RGB}, 0.16)`,
                            },
                        },
                    },
                    '& .MuiListItemIcon-root': {
                        color: COLORS.textPrimary,
                    },
                },
            },
        },
        MuiMenuItem: {
            styleOverrides: {
                root: {
                    color: COLORS.textPrimary,
                    '&:hover': {
                        backgroundColor: `rgba(${PRIMARY_RGB}, 0.06)`,
                    },
                    '&.Mui-selected': {
                        backgroundColor: `rgba(${PRIMARY_RGB}, 0.12)`,
                        '&:hover': {
                            backgroundColor: `rgba(${PRIMARY_RGB}, 0.16)`,
                        },
                    },
                },
            },
        },
    };
}
