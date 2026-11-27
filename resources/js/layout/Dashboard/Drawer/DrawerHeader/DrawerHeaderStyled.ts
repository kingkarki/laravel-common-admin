// material-ui
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

// ==============================|| DRAWER HEADER - STYLED ||============================== //

const DrawerHeaderStyled = styled(Box, { shouldForwardProp: (prop) => prop !== 'open' })<{ open: boolean }>(({ theme }) => ({
    ...theme.mixins.toolbar,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    variants: [
        {
            props: ({ open }) => open,
            style: { justifyContent: 'flex-start' },
        },
    ],
}));

export default DrawerHeaderStyled;
