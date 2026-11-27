// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - SELECT ||============================== //

export default function Select(theme: Theme) {
    return {
        MuiSelect: {
            styleOverrides: {
                select: {
                    color: 'black',
                    '&:focus': {
                        backgroundColor: 'transparent',
                    },
                },
                icon: {
                    color: theme.vars.palette.primary.main,
                },
            },
        },
    };
}
