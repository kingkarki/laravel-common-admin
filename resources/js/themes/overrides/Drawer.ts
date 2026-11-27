import { COLORS, RADIUS, SHADOW } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - DRAWER ||============================== //

export default function Drawer(theme: Theme) {
    return {
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundImage: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    ...theme.applyStyles('light', {
                        backgroundColor: COLORS.sidebar,
                        borderRight: 'none',
                        boxShadow: SHADOW.card,
                        borderTopRightRadius: RADIUS.cardLg,
                        borderBottomRightRadius: RADIUS.cardLg,
                    }),
                    ...theme.applyStyles('dark', {
                        backgroundColor: theme.vars.palette.background.paper,
                    }),
                },
            },
        },
    };
}
