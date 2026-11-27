import { Link, router } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import { COLORS, DARK_DRAWER_NAV, GRADIENT, LIGHT_DRAWER_NAV } from 'themes/tokens';

// material-ui
import Box from '@mui/material/Box';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Collapse from '@mui/material/Collapse';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import { styled, useColorScheme, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

// project imports
import SimpleBar from '@/components/_third-party/SimpleBar';
import Dot from 'components/@extended/Dot';
import IconButton from 'components/@extended/IconButton';
import Transitions from 'components/@extended/Transitions';
import { MenuOrientation, ThemeMode } from 'config';
import NavItem from './NavItem';

import { hasActiveChild, isUrlActive } from '@/utils/menuMatch';
import { getPersistedOpenCollapseMenus, persistCollapseMenuOpen, useGetMenuMaster } from 'api/menu';
import useConfig from 'hooks/useConfig';
import usePathname from 'hooks/usePathname';

// assets
import BorderOutlined from '@ant-design/icons/BorderOutlined';
import DownOutlined from '@ant-design/icons/DownOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import UpOutlined from '@ant-design/icons/UpOutlined';

// types
import { NavItemType } from '@/_types/menu';

type VirtualElement = {
    getBoundingClientRect: () => DOMRect;
    contextElement?: Element;
};

type ListItemClick =
    React.MouseEvent<HTMLButtonElement> | React.MouseEvent<HTMLAnchorElement> | React.MouseEvent<HTMLDivElement, MouseEvent> | undefined;

const PopperStyled = styled(Popper)(({ theme }) => ({
    overflow: 'visible',
    zIndex: 1202,
    minWidth: 180,
    '& > .MuiBox-root': {
        position: 'relative',
        '&:before': {
            content: '""',
            display: 'block',
            position: 'absolute',
            top: 25,
            ...(theme.direction !== 'rtl' && { left: -5 }),
            ...(theme.direction === 'rtl' && { right: -5 }),
            width: 10,
            height: 10,
            background: theme.vars.palette.background.paper,
            transform: 'translateY(-50%) rotate(45deg)',
            zIndex: 120,
            borderLeft: '2px solid',
            borderLeftColor: theme.vars.palette.divider,
            borderBottom: '2px solid',
            borderBottomColor: theme.vars.palette.divider,
        },
    },
    '&[data-popper-placement="right-end"]': {
        '.MuiPaper-root': { marginBottom: -8 },
        '&:before': { top: 'auto', bottom: 5 },
    },
}));

interface Props {
    menu: NavItemType;
    level: number;
    parentId: string;
    setSelectedItems: React.Dispatch<React.SetStateAction<string | undefined>>;
    selectedItems: string | undefined;
    setSelectedLevel: React.Dispatch<React.SetStateAction<number>>;
    selectedLevel: number;
}

export default function NavCollapse({ menu, level, parentId, setSelectedItems, selectedItems, setSelectedLevel, selectedLevel }: Props) {
    const theme = useTheme();
    const { menuMaster } = useGetMenuMaster();
    const drawerOpen = menuMaster.isDashboardDrawerOpened;
    const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));
    const { colorScheme } = useColorScheme();
    const { state } = useConfig();

    const pathname = usePathname();
    const childIsActive = hasActiveChild(menu, pathname);

    // open = true when a child is active OR user manually opened it (persisted across route changes)
    const [open, setOpen] = useState<boolean>(() => {
        if (childIsActive) {
            return true;
        }
        if (menu.id) {
            const persisted = getPersistedOpenCollapseMenus();
            if (typeof persisted[menu.id] === 'boolean') {
                return persisted[menu.id];
            }
        }
        return false;
    });

    // Sync open state when URL changes (e.g. page load / browser back / navigating into child route)
    useEffect(() => {
        if (childIsActive) {
            setOpen(true);
            if (menu.id) {
                persistCollapseMenuOpen(menu.id, true);
            }
        }
    }, [childIsActive, menu.id]);

    /** Highlight parent only when its own URL matches — not when a child route is active. */
    const isParentSelected = menu.url ? isUrlActive(menu.link ?? menu.url, pathname) : false;

    // Mini popper (collapsed drawer mode)
    const [anchorEl, setAnchorEl] = useState<VirtualElement | (() => VirtualElement) | null | undefined>(null);
    const [anchorElCollapse, setAnchorElCollapse] = React.useState<null | HTMLElement>(null);
    const miniMenuOpened = Boolean(anchorEl);
    const openCollapse = Boolean(anchorElCollapse);

    const handleClickCollapse = (event: React.MouseEvent<HTMLAnchorElement> | React.MouseEvent<HTMLDivElement, MouseEvent>) => {
        setAnchorElCollapse(event.currentTarget);
    };
    const handleCloseCollapse = () => setAnchorElCollapse(null);

    const handleClick = (event: ListItemClick, isRedirect: boolean) => {
        setAnchorEl(null);
        setSelectedLevel(level);
        if (drawerOpen) {
            setOpen((prev) => {
                const next = !prev;
                if (menu.id) {
                    persistCollapseMenuOpen(menu.id, next);
                }
                return next;
            });
            setSelectedItems(menu.id);
            if (menu.url && isRedirect) router.visit(menu.url);
        } else {
            setAnchorEl(event?.currentTarget);
        }
    };

    const handlerIconLink = () => {
        if (!drawerOpen && menu.url) router.visit(menu.url);
    };

    const handleHover = (event: React.MouseEvent<HTMLAnchorElement> | React.MouseEvent<HTMLDivElement, MouseEvent> | undefined) => {
        setAnchorEl(event?.currentTarget);
    };

    const handleMiniClose = () => setAnchorEl(null);

    const handleClose = () => {
        setOpen(false);
        setAnchorEl(null);
    };

    const navCollapse = menu.children?.map((item) => {
        switch (item.type) {
            case 'collapse':
                return (
                    <NavCollapse
                        key={item.id}
                        setSelectedItems={setSelectedItems}
                        setSelectedLevel={setSelectedLevel}
                        selectedLevel={selectedLevel}
                        selectedItems={selectedItems}
                        menu={item}
                        level={level + 1}
                        parentId={parentId}
                    />
                );
            case 'item':
                return <NavItem key={item.id} item={item} level={level + 1} />;
            default:
                return (
                    <Typography key={item.id} variant="h6" color="error" align="center">
                        Fix - Collapse or Item
                    </Typography>
                );
        }
    });

    const borderIcon = level === 1 ? <BorderOutlined style={{ fontSize: '1rem' }} /> : false;
    const Icon = menu.icon!;
    const menuIcon = menu.icon ? <Icon style={{ fontSize: drawerOpen ? '1rem' : '1.25rem' }} /> : borderIcon;
    const isLight = colorScheme === ThemeMode.LIGHT;
    const isMiniDrawerItem = !drawerOpen && level === 1;
    const collapseTextSx = {
        fontWeight: isParentSelected || open ? 600 : 500,
        fontSize: '0.875rem',
        color: isLight ? COLORS.textPrimary : DARK_DRAWER_NAV.color,
    };
    const popperId = miniMenuOpened ? `collapse-pop-${menu.id}` : undefined;
    const FlexBox = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' };
    const collapsedIconStyle = { fontSize: '0.625rem' };
    const collapsedIcon = open || miniMenuOpened ? <UpOutlined style={collapsedIconStyle} /> : <DownOutlined style={collapsedIconStyle} />;

    return (
        <>
            {state.menuOrientation !== MenuOrientation.HORIZONTAL || downLG ? (
                <>
                    <ListItemButton
                        id={`${menu.id}-button`}
                        selected={isParentSelected}
                        data-mini-nav={isMiniDrawerItem ? 'true' : undefined}
                        {...(!drawerOpen && {
                            onMouseEnter: (e: ListItemClick) => handleClick(e, true),
                            onMouseLeave: handleMiniClose,
                        })}
                        onClick={(e: ListItemClick) => {
                            if (drawerOpen && menu.isDropdown) {
                                handleClickCollapse(e as any);
                            } else {
                                handleClick(e, true);
                            }
                        }}
                        sx={(theme) => ({
                            mx: drawerOpen ? 1.5 : 0.75,
                            borderRadius: drawerOpen ? `${LIGHT_DRAWER_NAV.itemRadius}px` : '8px',
                            pl: drawerOpen ? `${12 + level * 12}px` : 1.5,
                            py: isMiniDrawerItem ? 0.75 : 0.9,
                            ...(isMiniDrawerItem && {
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                '&:hover': { bgcolor: 'transparent' },
                                '&.Mui-selected': {
                                    bgcolor: 'transparent !important',
                                    background: 'none !important',
                                },
                            }),
                            ...(drawerOpen && {
                                '&:hover': {
                                    bgcolor: isLight ? LIGHT_DRAWER_NAV.hoverBg : DARK_DRAWER_NAV.hoverBg,
                                },
                                '&.Mui-selected': {
                                    bgcolor: 'transparent',
                                    ...theme.applyStyles('dark', {
                                        bgcolor: 'transparent',
                                        color: DARK_DRAWER_NAV.color,
                                    }),
                                    '&:hover': {
                                        bgcolor: isLight ? LIGHT_DRAWER_NAV.hoverBg : DARK_DRAWER_NAV.hoverBg,
                                    },
                                },
                                ...theme.applyStyles('dark', {
                                    color: DARK_DRAWER_NAV.color,
                                }),
                            }),
                        })}
                    >
                        {menuIcon && (
                            <ListItemIcon
                                onClick={handlerIconLink}
                                sx={(theme) => ({
                                    minWidth: 28,
                                    color: isLight
                                        ? COLORS.textSecondary
                                        : open || isParentSelected
                                          ? DARK_DRAWER_NAV.color
                                          : DARK_DRAWER_NAV.iconColor,
                                    ...(isMiniDrawerItem && {
                                        borderRadius: '50%',
                                        width: LIGHT_DRAWER_NAV.miniIconSize,
                                        height: LIGHT_DRAWER_NAV.miniIconSize,
                                        minWidth: LIGHT_DRAWER_NAV.miniIconSize,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        ...(isParentSelected || childIsActive
                                            ? {
                                                  background: GRADIENT.primary,
                                                  color: LIGHT_DRAWER_NAV.selectedColor,
                                              }
                                            : {
                                                  '&:hover': {
                                                      bgcolor: isLight ? LIGHT_DRAWER_NAV.hoverBg : undefined,
                                                      ...theme.applyStyles('dark', { bgcolor: 'rgba(255,255,255,0.08)' }),
                                                  },
                                              }),
                                    }),
                                })}
                            >
                                {menuIcon}
                            </ListItemIcon>
                        )}

                        {(drawerOpen || (!drawerOpen && level !== 1)) && (
                            <ListItemText
                                primary={
                                    <Typography variant="body1" sx={collapseTextSx}>
                                        {menu.title as string}
                                    </Typography>
                                }
                                secondary={
                                    menu.caption && (
                                        <Typography variant="caption" color="secondary">
                                            {menu.caption as string}
                                        </Typography>
                                    )
                                }
                            />
                        )}

                        {(drawerOpen || (!drawerOpen && level !== 1)) &&
                            (menu?.url ? (
                                <IconButton
                                    onClick={(event: ListItemClick) => {
                                        event?.stopPropagation();
                                        handleClick(event, false);
                                    }}
                                    color="secondary"
                                    variant="outlined"
                                    sx={{
                                        width: 20,
                                        height: 20,
                                        mr: '-5px',
                                        color: open ? 'primary.main' : 'secondary.dark',
                                        borderColor: open ? 'primary.light' : 'secondary.light',
                                        '&:hover': { borderColor: open ? 'primary.main' : 'secondary.main' },
                                    }}
                                >
                                    {collapsedIcon}
                                </IconButton>
                            ) : (
                                <Box component="span" sx={{ color: open ? 'primary.main' : 'inherit' }}>
                                    {collapsedIcon}
                                </Box>
                            ))}

                        {!drawerOpen && (
                            <PopperStyled open={miniMenuOpened} anchorEl={anchorEl} placement="right-start" style={{ zIndex: 2001 }}>
                                {({ TransitionProps }) => (
                                    <Transitions in={miniMenuOpened} {...TransitionProps}>
                                        <Paper
                                            sx={(theme) => ({
                                                overflow: 'hidden',
                                                boxShadow: theme.vars.customShadows.z1,
                                                backgroundImage: 'none',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                            })}
                                        >
                                            <ClickAwayListener onClickAway={handleClose}>
                                                <SimpleBar sx={{ overflowX: 'hidden', overflowY: 'auto', maxHeight: '50vh' }}>
                                                    {navCollapse}
                                                </SimpleBar>
                                            </ClickAwayListener>
                                        </Paper>
                                    </Transitions>
                                )}
                            </PopperStyled>
                        )}
                    </ListItemButton>

                    {drawerOpen && !menu?.isDropdown && (
                        <Collapse in={open} timeout="auto" unmountOnExit>
                            <List sx={{ p: 0 }}>{navCollapse}</List>
                        </Collapse>
                    )}

                    {drawerOpen && menu?.isDropdown && (
                        <Menu
                            id={`${menu.id}-menu`}
                            aria-labelledby={`${menu.id}-button`}
                            anchorEl={anchorElCollapse}
                            open={openCollapse}
                            onClose={handleCloseCollapse}
                            onClick={handleCloseCollapse}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                            sx={{ '& .MuiListItemButton-root': { pl: 2 } }}
                            slotProps={{ paper: { sx: { boxShadow: theme.shadows[2] } } }}
                        >
                            {navCollapse}
                        </Menu>
                    )}
                </>
            ) : (
                <ListItemButton
                    {...(menu?.url && { component: Link, href: menu.url })}
                    id={`boundary-${popperId}`}
                    disableRipple
                    selected={isParentSelected}
                    onMouseEnter={handleHover}
                    onMouseLeave={handleClose}
                    onClick={handleHover}
                    aria-describedby={popperId}
                    className={anchorEl ? 'Mui-selected' : ''}
                    sx={{ '&.Mui-selected': { bgcolor: 'transparent', color: 'primary.main' } }}
                >
                    <Box onClick={handlerIconLink} sx={FlexBox}>
                        {menuIcon && <ListItemIcon sx={{ my: 'auto', minWidth: !menu.icon ? 18 : 28 }}>{menuIcon}</ListItemIcon>}
                        {!menuIcon && level !== 1 && (
                            <ListItemIcon
                                sx={{ my: 'auto', minWidth: !menu.icon ? 18 : 28, bgcolor: 'transparent', '&:hover': { bgcolor: 'transparent' } }}
                            >
                                <Dot size={4} color={isParentSelected || !!anchorEl ? 'primary' : 'secondary'} />
                            </ListItemIcon>
                        )}
                        <ListItemText
                            primary={
                                <Typography variant="body1" color="inherit" sx={{ my: 'auto' }}>
                                    {menu.title as string}
                                </Typography>
                            }
                        />
                        {miniMenuOpened ? <RightOutlined /> : <DownOutlined />}
                    </Box>

                    {anchorEl && (
                        <PopperStyled id={popperId} open={miniMenuOpened} anchorEl={anchorEl} placement="right-start" style={{ zIndex: 2001 }}>
                            {({ TransitionProps }) => (
                                <Transitions in={miniMenuOpened} {...TransitionProps}>
                                    <Paper sx={(theme) => ({ overflow: 'hidden', py: 0.5, boxShadow: theme.shadows[8], backgroundImage: 'none' })}>
                                        <ClickAwayListener onClickAway={handleClose}>
                                            <SimpleBar sx={{ overflowX: 'hidden', overflowY: 'auto', maxHeight: '50vh' }}>{navCollapse}</SimpleBar>
                                        </ClickAwayListener>
                                    </Paper>
                                </Transitions>
                            )}
                        </PopperStyled>
                    )}
                </ListItemButton>
            )}
        </>
    );
}
