import { COLORS, RADIUS, SHADOW } from 'themes/tokens';

// ==============================|| OVERRIDES - TABLE CONTAINER ||============================== //

export default function TableContainer() {
    return {
        MuiTableContainer: {
            styleOverrides: {
                root: {
                    borderRadius: RADIUS.cardMd,
                    backgroundColor: COLORS.card,
                    boxShadow: SHADOW.card,
                    border: `1px solid ${COLORS.border}`,
                    overflowX: 'auto',
                    maxWidth: '100%',
                },
            },
        },
    };
}
