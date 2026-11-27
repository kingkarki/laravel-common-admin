import { COLORS, RADIUS, SHADOW } from 'themes/tokens';
// material-ui
import Drawer from '@mui/material/Drawer';
import { CSSObject, styled, Theme } from '@mui/material/styles';

// project imports
import { DRAWER_WIDTH, MINI_DRAWER_WIDTH } from 'config';

const openedMixin = (theme: Theme) =>
    ({
        width: DRAWER_WIDTH,
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
        overflowX: 'hidden',
        boxShadow: 'none',
        ...theme.applyStyles('light', {
            '& .MuiDrawer-paper': {
                margin: '12px 0 12px 12px',
                height: 'calc(100% - 24px)',
                borderRadius: `0 ${RADIUS.cardLg}px ${RADIUS.cardLg}px 0`,
                border: `1px solid ${COLORS.border}`,
                boxShadow: SHADOW.card,
                backgroundColor: COLORS.sidebar,
                display: 'flex',
                flexDirection: 'column',
            },
        }),
        ...theme.applyStyles('dark', { boxShadow: theme.vars.customShadows.z1 }),
    }) as CSSObject;

const closedMixin = (theme: Theme) =>
    ({
        transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
        }),
        overflowX: 'hidden',
        width: MINI_DRAWER_WIDTH,
        boxShadow: theme.vars.customShadows.z1,
        ...theme.applyStyles('light', {
            '& .MuiDrawer-paper': {
                margin: '12px 0 12px 12px',
                height: 'calc(100% - 24px)',
                borderRadius: `0 ${RADIUS.cardMd}px ${RADIUS.cardMd}px 0`,
                border: `1px solid ${COLORS.border}`,
                backgroundColor: COLORS.sidebar,
                display: 'flex',
                flexDirection: 'column',
            },
        }),
    }) as CSSObject;

// ==============================|| DRAWER - MINI STYLED ||============================== //

const MiniDrawerStyled = styled(Drawer, { shouldForwardProp: (prop) => prop !== 'open' })(({ theme }) => ({
    width: DRAWER_WIDTH,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    variants: [
        {
            props: ({ open }) => open,
            style: { ...openedMixin(theme), '& .MuiDrawer-paper': openedMixin(theme) },
        },
        {
            props: ({ open }) => !open,
            style: { ...closedMixin(theme), '& .MuiDrawer-paper': closedMixin(theme) },
        },
    ],
}));

export default MiniDrawerStyled;
