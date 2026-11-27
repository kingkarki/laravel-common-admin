// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - APP BAR ||============================== //

export default function AppBar(theme: Theme) {
    return {
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    ...theme.applyStyles('light', {
                        backgroundColor: 'transparent',
                        boxShadow: 'none',
                    }),
                    ...theme.applyStyles('dark', {
                        backgroundColor: theme.vars.palette.background.paper,
                    }),
                },
                colorInherit: {
                    ...theme.applyStyles('light', {
                        backgroundColor: 'transparent',
                    }),
                },
            },
        },
    };
}
