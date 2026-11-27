import { Link, router } from '@inertiajs/react';
import { COLORS, DARK_DRAWER_NAV, GRADIENT, LIGHT_DRAWER_NAV } from 'themes/tokens';

// material-ui
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Theme, useColorScheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

// project imports
import Dot from 'components/@extended/Dot';
import IconButton from 'components/@extended/IconButton';

import { isUrlActive } from '@/utils/menuMatch';
import { handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import { MenuOrientation, NavActionType, ThemeMode } from 'config';
import useConfig from 'hooks/useConfig';
import usePathname from 'hooks/usePathname';

// types
import { LinkTarget, NavItemType } from '@/_types/menu';

interface Props {
    item: NavItemType;
    level: number;
    isParents?: boolean;
    setSelectedID?: React.Dispatch<React.SetStateAction<string | undefined>>;
}

// ==============================|| NAVIGATION - LIST ITEM ||============================== //

export default function NavItem({ item, level, isParents = false, setSelectedID }: Props) {
    const { menuMaster } = useGetMenuMaster();
    const drawerOpen = menuMaster.isDashboardDrawerOpened;

    const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));
    const downSM = useMediaQuery((theme) => theme.breakpoints.down('sm'));
    const { colorScheme } = useColorScheme();
    const { state } = useConfig();

    const pathname = usePathname();

    let itemTarget: LinkTarget = '_self';
    if (item.target) {
        itemTarget = '_blank';
    }

    const itemHandler = () => {
        if (downSM) handlerDrawerOpen(false);
        if (isParents && setSelectedID) {
            setSelectedID(item.id);
        }
    };

    const Icon = item.icon!;
    const itemIcon = item.icon ? (
        <Icon
            style={{
                fontSize: drawerOpen ? '1.05rem' : '1.2rem',
                ...(state.menuOrientation === MenuOrientation.HORIZONTAL && isParents && { fontSize: 20, stroke: '1.5' }),
            }}
        />
    ) : (
        false
    );

    const isSelected = isUrlActive(item?.link ? item.link : item.url, pathname);
    const isLight = colorScheme === ThemeMode.LIGHT;

    const navTextSx = (theme: Theme) => ({
        fontWeight: isSelected ? 600 : 500,
        fontSize: '0.875rem',
        color: isSelected ? LIGHT_DRAWER_NAV.selectedColor : isLight ? COLORS.textPrimary : DARK_DRAWER_NAV.color,
    });

    const navIconColor = (theme: Theme) => (isSelected ? LIGHT_DRAWER_NAV.selectedColor : isLight ? COLORS.textSecondary : DARK_DRAWER_NAV.iconColor);

    const isMiniDrawerItem = !drawerOpen && level === 1;

    const navItemSx = (theme: Theme) => ({
        zIndex: 1201,
        cursor: 'pointer',
        mx: drawerOpen ? 1.5 : 0.75,
        borderRadius: drawerOpen ? `${LIGHT_DRAWER_NAV.itemRadius}px` : '8px',
        pl: drawerOpen ? `${12 + level * 12}px` : 1.5,
        pr: drawerOpen ? 1.5 : 1,
        py: isMiniDrawerItem ? 0.75 : 0.9,
        transition: 'background-color 0.2s ease, color 0.2s ease',
        ...(isMiniDrawerItem && {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: LIGHT_DRAWER_NAV.miniIconSize + 12,
            px: 0.5,
            '&:hover': { bgcolor: 'transparent' },
            '&.Mui-selected': {
                bgcolor: 'transparent !important',
                background: 'none !important',
                backgroundImage: 'none !important',
                color: 'inherit',
                '&:hover': {
                    bgcolor: 'transparent !important',
                    background: 'none !important',
                },
            },
        }),
        ...(drawerOpen && {
            '&:hover': {
                bgcolor: isSelected ? undefined : isLight ? LIGHT_DRAWER_NAV.hoverBg : DARK_DRAWER_NAV.hoverBg,
            },
            '&.Mui-selected': {
                background: isLight ? GRADIENT.primary : GRADIENT.primary,
                color: DARK_DRAWER_NAV.selectedColor,
                borderRight: 'none',
                '& .MuiListItemIcon-root': { color: DARK_DRAWER_NAV.selectedColor },
                '& .MuiTypography-root': { color: DARK_DRAWER_NAV.selectedColor },
                '&:hover': {
                    background: isLight ? GRADIENT.primaryHover : GRADIENT.primaryHover,
                    color: DARK_DRAWER_NAV.selectedColor,
                },
            },
            ...theme.applyStyles('dark', {
                color: isSelected ? DARK_DRAWER_NAV.selectedColor : DARK_DRAWER_NAV.color,
            }),
        }),
    });

    const chipSx = {
        background: isSelected ? '#fff' : GRADIENT.primary,
        color: isSelected ? COLORS.textPrimary : '#fff',
        fontWeight: 600,
        height: 22,
        fontSize: '0.7rem',
        '& .MuiChip-label': { color: isSelected ? COLORS.textPrimary : '#fff', px: 1 },
    };

    return (
        <>
            {state.menuOrientation !== MenuOrientation.HORIZONTAL || downLG ? (
                <Box sx={{ position: 'relative' }}>
                    <ListItemButton
                        disabled={item.disabled}
                        selected={isSelected}
                        data-mini-nav={isMiniDrawerItem ? 'true' : undefined}
                        sx={navItemSx}
                        onClick={() => {
                            itemHandler();
                            if (item.url) router.visit(item.url);
                        }}
                    >
                        {itemIcon && (
                            <ListItemIcon
                                sx={(theme) => ({
                                    minWidth: 32,
                                    color: navIconColor(theme),
                                    ...(isMiniDrawerItem && {
                                        borderRadius: '50%',
                                        width: LIGHT_DRAWER_NAV.miniIconSize,
                                        height: LIGHT_DRAWER_NAV.miniIconSize,
                                        minWidth: LIGHT_DRAWER_NAV.miniIconSize,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'background 0.2s ease, color 0.2s ease',
                                        ...(isSelected
                                            ? {
                                                  background: GRADIENT.primary,
                                                  color: LIGHT_DRAWER_NAV.selectedColor,
                                                  '&:hover': {
                                                      background: GRADIENT.primaryHover,
                                                      color: LIGHT_DRAWER_NAV.selectedColor,
                                                  },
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
                                {!drawerOpen && level === 1 && item.chip ? (
                                    <Badge
                                        badgeContent={item.chip.label}
                                        color="default"
                                        max={99}
                                        overlap="rectangular"
                                        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                                        sx={{
                                            '& .MuiBadge-badge': {
                                                fontSize: '0.65rem',
                                                fontWeight: 700,
                                                minWidth: 18,
                                                height: 18,
                                                background: GRADIENT.primary,
                                                color: '#fff',
                                            },
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{itemIcon}</Box>
                                    </Badge>
                                ) : (
                                    itemIcon
                                )}
                            </ListItemIcon>
                        )}
                        {(drawerOpen || (!drawerOpen && level !== 1)) && (
                            <ListItemText
                                primary={
                                    <Typography variant="body1" sx={navTextSx}>
                                        {item.title as string}
                                    </Typography>
                                }
                            />
                        )}
                        {(drawerOpen || (!drawerOpen && level !== 1)) && item.chip && (
                            <Chip
                                color={item.chip.color}
                                variant={item.chip.variant}
                                size={item.chip.size}
                                label={item.chip.label}
                                avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
                                sx={chipSx}
                            />
                        )}
                    </ListItemButton>
                    {(drawerOpen || (!drawerOpen && level !== 1)) &&
                        item?.actions &&
                        item?.actions.map((action, index) => {
                            const ActionIcon = action.icon!;
                            const callAction = action?.function;
                            return (
                                <IconButton
                                    key={index}
                                    {...(action.type === NavActionType.FUNCTION && {
                                        onClick: (event) => {
                                            event.stopPropagation();
                                            callAction();
                                        },
                                    })}
                                    {...(action.type === NavActionType.LINK && {
                                        component: Link,
                                        href: action.url,
                                        target: action.target ? '_blank' : '_self',
                                    })}
                                    color="secondary"
                                    variant="outlined"
                                    sx={{
                                        position: 'absolute',
                                        top: 12,
                                        right: 20,
                                        zIndex: 1202,
                                        width: 20,
                                        height: 20,
                                        mr: -1,
                                        ml: 1,
                                        color: 'secondary.dark',
                                        borderColor: isSelected ? 'primary.light' : 'secondary.light',
                                        '&:hover': { borderColor: isSelected ? 'primary.main' : 'secondary.main' },
                                    }}
                                >
                                    <ActionIcon style={{ fontSize: '0.625rem' }} />
                                </IconButton>
                            );
                        })}
                </Box>
            ) : (
                <ListItemButton
                    component={Link}
                    href={item.url!}
                    target={itemTarget}
                    disabled={item.disabled}
                    selected={isSelected}
                    onClick={itemHandler}
                    sx={{
                        zIndex: 1201,
                        ...(isParents && { p: 1, mr: 1 }),
                    }}
                >
                    {itemIcon && (
                        <ListItemIcon
                            sx={{
                                minWidth: 28,
                                ...(!drawerOpen && {
                                    borderRadius: 1.5,
                                    width: 28,
                                    height: 28,
                                    alignItems: 'center',
                                    justifyContent: 'flex-start',
                                    '&:hover': { bgcolor: 'transparent' },
                                }),
                            }}
                        >
                            {itemIcon}
                        </ListItemIcon>
                    )}

                    {!itemIcon && (
                        <ListItemIcon sx={{ minWidth: 28 }}>
                            <Dot size={4} color={isSelected ? 'primary' : 'secondary'} />
                        </ListItemIcon>
                    )}
                    <ListItemText
                        primary={
                            <Typography variant="h6" color={isSelected ? 'primary.main' : 'secondary.dark'}>
                                {item.title as string}
                            </Typography>
                        }
                    />
                    {(drawerOpen || (!drawerOpen && level !== 1)) && item.chip && (
                        <Chip color={item.chip.color} variant={item.chip.variant} size={item.chip.size} label={item.chip.label} sx={chipSx} />
                    )}
                </ListItemButton>
            )}
        </>
    );
}
