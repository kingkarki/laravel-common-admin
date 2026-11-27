import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import { Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

// project imports
import menuItems from 'menu-items';
import NavGroup from './NavGroup';
import NavItem from './NavItem';

import { useGetMenuMaster } from 'api/menu';
import { HORIZONTAL_MAX_ITEM, MenuOrientation } from 'config';
import useConfig from 'hooks/useConfig';

// types
import { NavItemType } from '@/_types/menu';

// ==============================|| DRAWER CONTENT - NAVIGATION ||============================== //

export default function Navigation() {
    const { state } = useConfig();
    const { menuMaster } = useGetMenuMaster();
    const drawerOpen = menuMaster.isDashboardDrawerOpened;
    const downLG = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));
    const [selectedID, setSelectedID] = useState<string | undefined>('');
    const [selectedItems, setSelectedItems] = useState<string | undefined>('');
    const [selectedLevel, setSelectedLevel] = useState<number>(0);

    const isHorizontal = state.menuOrientation === MenuOrientation.HORIZONTAL && !downLG;

    const lastItem = isHorizontal ? HORIZONTAL_MAX_ITEM : null;
    let lastItemIndex = menuItems.items.length - 1;
    let remItems: NavItemType[] = [];
    let lastItemId: string;

    if (lastItem && lastItem < menuItems.items.length) {
        lastItemId = menuItems.items[lastItem - 1].id!;
        lastItemIndex = lastItem - 1;
        remItems = menuItems.items.slice(lastItem - 1, menuItems.items.length).map((item) => ({
            title: item.title,
            elements: item.children,
            icon: item.icon,
            ...(item.url && {
                url: item.url,
            }),
        }));
    }

    const navGroups = menuItems.items.slice(0, lastItemIndex + 1).map((item, index) => {
        switch (item.type) {
            case 'group':
                if (item.url && item.id !== lastItemId) {
                    return (
                        <List key={item.id} sx={{ zIndex: 0, ...(isHorizontal && { mt: 0.5 }) }}>
                            {!isHorizontal && index !== 0 && <Divider key={`divider-${item.id}`} sx={{ my: 0.5 }} />}
                            <NavItem key={`navitem-${item.id}`} item={item} level={1} isParents setSelectedID={setSelectedID} />
                        </List>
                    );
                }

                return (
                    <NavGroup
                        key={item.id}
                        isFirst={index === 0}
                        setSelectedID={setSelectedID}
                        setSelectedItems={setSelectedItems}
                        setSelectedLevel={setSelectedLevel}
                        selectedLevel={selectedLevel}
                        selectedID={selectedID}
                        selectedItems={selectedItems}
                        lastItem={lastItem!}
                        remItems={remItems}
                        lastItemId={lastItemId}
                        item={item}
                    />
                );
            default:
                return (
                    <Typography key={item.id} variant="h6" color="error" align="center">
                        {/* Fix - Navigation Group */}
                    </Typography>
                );
        }
    });

    return (
        <Box
            sx={{
                pt: drawerOpen ? (isHorizontal ? 0 : 0.2) : 0,
                ...(!isHorizontal && { '& > ul:first-of-type': { mt: 0 } }),
                display: isHorizontal ? { xs: 'block', lg: 'flex' } : 'block',
            }}
        >
            {navGroups}
        </Box>
    );
}
