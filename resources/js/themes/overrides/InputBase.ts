// ==============================|| OVERRIDES - INPUT BASE ||============================== //

// material-ui
import { Theme } from '@mui/material/styles';

export default function InputBase(theme: Theme) {
    const darkText = { color: '#fff' };
    const darkPlaceholder = { color: '#fff', opacity: 0.7 };

    return {
        MuiInputBase: {
            styleOverrides: {
                root: {
                    color: 'black',
                    ...theme.applyStyles('dark', darkText),
                    '& input': {
                        color: 'black',
                        '&::placeholder': {
                            color: '#9e9e9e',
                            WebkitTextFillColor: '#9e9e9e',
                            opacity: 1,
                        },
                        ...theme.applyStyles('dark', { color: '#fff', '&::placeholder': darkPlaceholder }),
                    },
                    '& textarea': {
                        color: 'black',
                        '&::placeholder': {
                            color: '#9e9e9e',
                            WebkitTextFillColor: '#9e9e9e',
                            opacity: 1,
                        },
                        ...theme.applyStyles('dark', { color: '#fff', '&::placeholder': darkPlaceholder }),
                    },
                },
                sizeSmall: {
                    fontSize: '0.75rem',
                },
            },
        },
    };
}
