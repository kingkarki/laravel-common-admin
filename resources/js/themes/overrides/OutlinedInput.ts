import { COLORS, PRIMARY_RGB } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// project imports
import getColors from 'utils/getColors';
import getShadow from 'utils/getShadow';

// types
import { ColorProps } from '@/_types/extended';

interface Props {
    variant: ColorProps;
    theme: Theme;
}

// ==============================|| OVERRIDES - INPUT BORDER & SHADOWS ||============================== //

function getColor({ variant, theme }: Props) {
    const colors = getColors(theme, variant);
    const { light } = colors;

    const shadows = getShadow(theme, `${variant}`);

    return {
        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: light },
        '&.Mui-focused': {
            boxShadow: shadows,
            '& .MuiOutlinedInput-notchedOutline': {
                borderColor: COLORS.primary,
                borderWidth: '1.5px',
                boxShadow: `0 0 0 3px rgba(${PRIMARY_RGB}, 0.15)`,
            },
        },
    };
}

// ==============================|| OVERRIDES - OUTLINED INPUT ||============================== //

export default function OutlinedInput(theme: Theme) {
    return {
        MuiOutlinedInput: {
            styleOverrides: {
                input: {
                    padding: '14px 16px',
                    minHeight: '20px',
                    color: 'black',
                    '&::placeholder': {
                        color: '#9e9e9e',
                        WebkitTextFillColor: '#9e9e9e',
                        opacity: 1,
                    },
                    ...theme.applyStyles('dark', {
                        color: '#fff',
                        '&::placeholder': { color: '#fff', opacity: 0.7 },
                    }),
                    '&.Mui-disabled': {
                        WebkitTextFillColor: 'rgba(0, 0, 0, 0.45) !important',
                        color: 'rgba(0, 0, 0, 0.45) !important',
                    },
                },
                notchedOutline: {
                    borderColor: COLORS.border,
                    borderWidth: '1px',
                    borderRadius: 12,
                    ...theme.applyStyles('dark', { borderColor: theme.vars.palette.grey[200] }),
                },
                root: {
                    borderRadius: 12,
                    minHeight: 48,
                    ...getColor({ variant: 'primary', theme }),
                    '&.Mui-error': { ...getColor({ variant: 'error', theme }) },
                    '&.Mui-focused': {
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: COLORS.primary,
                            borderWidth: '1.5px',
                            boxShadow: `0 0 0 3px rgba(${PRIMARY_RGB}, 0.15)`,
                        },
                    },
                    color: 'black',
                    ...theme.applyStyles('dark', { color: '#fff' }),
                },
                inputSizeSmall: {
                    padding: '7.5px 8px 7.5px 12px',
                    color: 'black',
                    ...theme.applyStyles('dark', { color: '#fff' }),
                },
                inputMultiline: {
                    padding: 0,
                    color: 'black',
                    ...theme.applyStyles('dark', { color: '#fff' }),
                },
                colorSecondary: getColor({ variant: 'secondary', theme }),
                colorError: getColor({ variant: 'error', theme }),
                colorWarning: getColor({ variant: 'warning', theme }),
                colorInfo: getColor({ variant: 'info', theme }),
                colorSuccess: getColor({ variant: 'success', theme }),
            },
        },
        // DatePicker (MUI X) uses different class names
        MuiPickersOutlinedInput: {
            styleOverrides: {
                root: {
                    color: 'black !important',
                    '& input': {
                        color: 'black !important',
                        WebkitTextFillColor: 'black !important',
                        '&::placeholder': {
                            color: '#9e9e9e !important',
                            WebkitTextFillColor: '#9e9e9e !important',
                            opacity: 1,
                        },
                    },
                    '& .MuiPickersOutlinedInput-notchedOutline': {
                        borderColor: theme.vars.palette.grey[400],
                        borderWidth: '1px',
                        ...theme.applyStyles('dark', { borderColor: theme.vars.palette.grey[200] }),
                    },
                    '&:hover .MuiPickersOutlinedInput-notchedOutline': {
                        borderColor: theme.vars.palette.primary.light,
                    },
                    '&.Mui-focused .MuiPickersOutlinedInput-notchedOutline': {
                        borderColor: COLORS.primary,
                        borderWidth: '2px',
                    },
                },
                // Hidden native input only — not the visible date segments container
                input: {
                    color: 'black !important',
                    WebkitTextFillColor: 'black !important',
                },
                // Visible field: default MUI-X uses 16.5px vertical padding vs theme OutlinedInput 10.5px
                sectionsContainer: {
                    color: 'black !important',
                    paddingTop: '10.5px !important',
                    paddingBottom: '10.5px !important',
                },
            },
        },
        // DatePicker input base
        MuiPickersInputBase: {
            styleOverrides: {
                root: {
                    color: 'black !important',
                    '& input': {
                        color: 'black !important',
                        WebkitTextFillColor: 'black !important',
                    },
                },
                input: {
                    color: 'black !important',
                    WebkitTextFillColor: 'black !important',
                },
                sectionsContainer: {
                    color: 'black !important',
                },
            },
        },
        // DatePicker section list (for date segments)
        MuiPickersSectionList: {
            styleOverrides: {
                root: {
                    color: 'black !important',
                },
                section: {
                    color: 'black !important',
                },
                sectionContent: {
                    color: 'black !important',
                    '&[aria-valuetext="Empty"]': {
                        color: '#9e9e9e !important',
                        WebkitTextFillColor: '#9e9e9e !important',
                    },
                },
            },
        },
    };
}
