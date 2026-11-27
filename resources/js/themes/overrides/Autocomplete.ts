import { COLORS, PRIMARY_RGB } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - AUTOCOMPLETE ||============================== //

export default function Autocomplete(theme: Theme) {
    return {
        MuiAutocomplete: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        padding: '3px 9px',
                        color: COLORS.textPrimary,
                    },
                },
                input: {
                    color: COLORS.textPrimary,
                },
                tag: {
                    color: COLORS.textPrimary,
                },
                popupIndicator: {
                    width: 'auto',
                    height: 'auto',
                },
                clearIndicator: {
                    width: 'auto',
                    height: 'auto',
                },
                paper: {
                    background: COLORS.card,
                    color: COLORS.textPrimary,
                    boxShadow: theme.vars.customShadows.z1,
                },
                listbox: {
                    '& .MuiAutocomplete-option': {
                        color: COLORS.textPrimary,
                        '&:hover': {
                            backgroundColor: `rgba(${PRIMARY_RGB}, 0.06)`,
                        },
                        '&[aria-selected="true"]': {
                            backgroundColor: `rgba(${PRIMARY_RGB}, 0.12)`,
                            '&:hover': {
                                backgroundColor: `rgba(${PRIMARY_RGB}, 0.16)`,
                            },
                        },
                        '&.Mui-focused': {
                            backgroundColor: `rgba(${PRIMARY_RGB}, 0.1)`,
                        },
                    },
                },
                noOptions: {
                    color: COLORS.textPrimary,
                },
                loading: {
                    color: COLORS.textPrimary,
                },
            },
        },
    };
}
