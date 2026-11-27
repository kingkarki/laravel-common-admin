import { COLORS, GRADIENT } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - TABLE HEAD ||============================== //

export default function TableHead(theme: Theme) {
    return {
        MuiTableHead: {
            styleOverrides: {
                root: {
                    '& .MuiTableCell-root': {
                        whiteSpace: 'nowrap',
                    },
                    '& .MuiTableSortLabel-root': {
                        whiteSpace: 'nowrap',
                    },
                    ...theme.applyStyles('light', {
                        backgroundColor: COLORS.inset,
                        borderTop: 'none',
                        borderBottom: `1px solid ${COLORS.border}`,
                        '& .MuiTableCell-root': {
                            color: COLORS.textSecondary,
                            fontWeight: 600,
                            fontSize: '0.8125rem',
                            letterSpacing: '0.02em',
                            textTransform: 'none',
                            borderBottom: 'none',
                            py: 1.75,
                            whiteSpace: 'nowrap',
                            [theme.breakpoints.down('md')]: {
                                py: 1.25,
                                px: 1.25,
                                fontSize: '0.75rem',
                            },
                            '@media (max-width: 830px)': {
                                py: 1,
                                px: 1,
                                fontSize: '0.7rem',
                            },
                        },
                        '& .MuiTableSortLabel-root': {
                            color: COLORS.textSecondary,
                            whiteSpace: 'nowrap',
                            '&:hover': { color: COLORS.textPrimary },
                            '&.Mui-active': { color: COLORS.textPrimary },
                        },
                        '& .MuiTableSortLabel-icon': {
                            color: `${COLORS.primary} !important`,
                            fontSize: '1rem',
                            '@media (max-width: 830px)': {
                                fontSize: '0.85rem',
                            },
                        },
                    }),
                    ...theme.applyStyles('dark', {
                        background: GRADIENT.primary,
                        borderTop: '1px solid',
                        borderTopColor: theme.vars.palette.divider,
                        borderBottom: '2px solid',
                        borderBottomColor: theme.vars.palette.divider,
                        '& .MuiTableCell-root': {
                            color: 'white',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            letterSpacing: '0.03em',
                            py: 1.5,
                            whiteSpace: 'nowrap',
                            [theme.breakpoints.down('md')]: {
                                py: 1.25,
                                px: 1.25,
                                fontSize: '0.72rem',
                            },
                            '@media (max-width: 830px)': {
                                py: 1,
                                px: 1,
                                fontSize: '0.68rem',
                            },
                        },
                        '& .MuiTableSortLabel-root': {
                            color: 'white',
                            whiteSpace: 'nowrap',
                            '&:hover': { color: 'white' },
                            '&.Mui-active': { color: 'white' },
                        },
                        '& .MuiTableSortLabel-icon': {
                            color: 'white !important',
                            fontSize: '1rem',
                            '@media (max-width: 830px)': {
                                fontSize: '0.85rem',
                            },
                        },
                    }),
                },
            },
        },
    };
}
