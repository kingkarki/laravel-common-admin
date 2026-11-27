import { ReactNode, useMemo } from 'react';
import { COLORS, RADIUS } from 'themes/tokens';

// material-ui
import AppBar, { AppBarProps } from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';

// project imports
import HeaderContent from './HeaderContent';

// ==============================|| MAIN LAYOUT - HEADER ||============================== //

export default function Header() {
    const headerContent = useMemo(() => <HeaderContent />, []);

    const mainHeader: ReactNode = (
        <Box
            sx={(theme) => ({
                mx: { xs: 1.5, sm: 2 },
                mt: { xs: 1.5, sm: 2 },
                mb: 0.5,
                borderRadius: `${RADIUS.header}px`,
                minHeight: 72,
                display: 'flex',
                alignItems: 'center',
                ...theme.applyStyles('light', {
                    bgcolor: COLORS.sidebar,
                    border: `1px solid ${COLORS.border}`,
                    boxShadow: 'none',
                }),
                ...theme.applyStyles('dark', {
                    bgcolor: theme.vars.palette.background.paper,
                    border: 'none',
                    boxShadow: 'none',
                }),
            })}
        >
            <Toolbar
                sx={{
                    minHeight: '72px !important',
                    width: '100%',
                    px: { xs: 1.5, sm: 2.5 },
                    bgcolor: 'transparent',
                    backgroundImage: 'none',
                }}
            >
                {headerContent}
            </Toolbar>
        </Box>
    );

    const appBar: AppBarProps = {
        position: 'static',
        elevation: 0,
        sx: {
            bgcolor: 'transparent',
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            boxShadow: 'none',
            width: '100%',
        },
    };

    return <AppBar {...appBar}>{mainHeader}</AppBar>;
}
