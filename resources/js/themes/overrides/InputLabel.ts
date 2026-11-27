import { GRADIENT } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - INPUT LABEL ||============================== //

export default function InputLabel(theme: Theme) {
    return {
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    color: 'black',
                    fontWeight: 500,
                },
                outlined: {
                    color: 'black', // Unfocused state - black text
                    lineHeight: '1rem',
                    top: -4,
                    '&.MuiInputLabel-sizeSmall': {
                        lineHeight: '1em',
                    },
                    '&.MuiInputLabel-shrink': {
                        background: GRADIENT.primary,
                        color: 'white !important', // Focused/floating state - white text
                        padding: '2px 8px', // Added vertical padding
                        marginLeft: -6,
                        top: 2,
                        lineHeight: '1rem',
                        borderRadius: '4px',
                        '&.Mui-focused': {
                            color: 'white !important',
                        },
                    },
                },
            },
        },
    };
}
