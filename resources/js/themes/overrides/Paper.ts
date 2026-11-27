import { COLORS, RADIUS, SHADOW } from 'themes/tokens';

// ==============================|| OVERRIDES - PAPER ||============================== //

export default function Paper() {
    return {
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
                elevation0: {
                    backgroundColor: COLORS.card,
                },
                rounded: {
                    borderRadius: RADIUS.cardMd,
                },
                elevation1: {
                    boxShadow: SHADOW.card,
                    borderRadius: RADIUS.cardMd,
                },
            },
        },
    };
}
