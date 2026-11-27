import { useMemo } from 'react';

// material-ui
import Box from '@mui/material/Box';

// project imports
import DrawerContent from './DrawerContent';
import DrawerHeader from './DrawerHeader';
import MiniDrawerStyled from './MiniDrawerStyled';

import { useGetMenuMaster } from 'api/menu';

// ==============================|| MAIN LAYOUT - DRAWER ||============================== //

export default function MainDrawer() {
    const { menuMaster } = useGetMenuMaster();
    const drawerOpen = menuMaster.isDashboardDrawerOpened;

    const drawerContent = useMemo(() => <DrawerContent />, []);
    const drawerHeader = useMemo(() => <DrawerHeader open={drawerOpen} />, [drawerOpen]);

    return (
        <Box component="nav" sx={{ flexShrink: 0, zIndex: 1200 }} aria-label="mailbox folders">
            <MiniDrawerStyled variant="permanent" open={drawerOpen}>
                {drawerHeader}
                {drawerContent}
            </MiniDrawerStyled>
        </Box>
    );
}
