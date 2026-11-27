import { COLORS } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - TABLE BODY ||============================== //

export default function TableBody(theme: Theme) {
    return {
        MuiTableBody: {
            styleOverrides: {
                root: {
                    backgroundColor: COLORS.card,
                    '& .MuiTableCell-root': {
                        color: COLORS.textPrimary,
                        borderColor: COLORS.border,
                        py: 1.75,
                    },
                    '& .MuiTableRow-root': {
                        transition: 'background-color 0.2s ease',
                        '&:hover': {
                            backgroundColor: COLORS.inset,
                        },
                    },
                    ...theme.applyStyles('dark', {
                        '& .MuiTableRow-root:hover': {
                            backgroundColor: theme.vars.palette.action.hover,
                        },
                    }),
                },
            },
        },
    };
}
