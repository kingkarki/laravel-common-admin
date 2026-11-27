import { router, usePage } from '@inertiajs/react';
import { MouseEvent, useState } from 'react';
import { COLORS } from 'themes/tokens';

// material-ui
import Box from '@mui/material/Box';
import IconButton, { IconButtonProps } from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { styled } from '@mui/material/styles';

// project imports
import { useGetMenuMaster } from 'api/menu';
import Avatar from 'components/@extended/Avatar';

// assets
import LogoutOutlined from '@ant-design/icons/LogoutOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';

interface ExpandMoreProps extends IconButtonProps {
    expand: boolean;
    drawerOpen: boolean;
}

const ExpandMore = styled(IconButton, {
    shouldForwardProp: (prop) => prop !== 'theme' && prop !== 'expand' && prop !== 'drawerOpen',
})<ExpandMoreProps>(({ theme }) => ({
    transform: 'rotate(-90deg)',
    marginLeft: 'auto',
    color: theme.vars.palette.secondary.dark,
    transition: theme.transitions.create('transform', {
        duration: theme.transitions.duration.shortest,
    }),
    variants: [
        {
            props: ({ expand }) => !expand,
            style: { transform: 'rotate(0deg)' },
        },
        {
            props: ({ drawerOpen }) => !drawerOpen,
            style: { opacity: 0, width: 50, height: 50, padding: 0 },
        },
    ],
}));

// ==============================|| DRAWER - USER ||============================== //

export default function NavUser() {
    const { menuMaster } = useGetMenuMaster();
    const drawerOpen = menuMaster.isDashboardDrawerOpened;
    const { auth } = usePage<any>().props;
    const user = auth?.user;

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleClose();
        router.post(
            '/logout',
            {},
            {
                onSuccess: () => {
                    router.visit('/login');
                },
            },
        );
    };

    const userFullName = user.email.split('@')[0];

    return (
        <Box
            sx={{
                flexShrink: 0,
                p: 1.25,
                px: !drawerOpen ? 1.25 : 2.5,
                mx: drawerOpen ? 1 : 0.5,
                borderTop: '1px solid',
                borderTopColor: COLORS.border,
                ...(!drawerOpen && { display: 'flex', justifyContent: 'center' }),
            }}
        >
            <List disablePadding>
                <ListItem
                    disablePadding
                    secondaryAction={
                        <ExpandMore
                            expand={open}
                            drawerOpen={drawerOpen}
                            id="basic-button"
                            aria-controls={open ? 'basic-menu' : undefined}
                            aria-haspopup="true"
                            aria-expanded={open ? 'true' : undefined}
                            onClick={handleClick}
                            aria-label="show more"
                        >
                            <RightOutlined style={{ fontSize: '0.625rem' }} />
                        </ExpandMore>
                    }
                    sx={{
                        ...(drawerOpen
                            ? { '& .MuiListItemSecondaryAction-root': { right: -16 } }
                            : {
                                  justifyContent: 'center',
                                  pr: '0 !important',
                                  '& .MuiListItemAvatar-root': {
                                      minWidth: 0,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                  },
                                  '& .MuiListItemText-root': { display: 'none' },
                                  '& .MuiListItemSecondaryAction-root': {
                                      top: '50%',
                                      right: '50%',
                                      transform: 'translate(50%, -50%)',
                                  },
                              }),
                    }}
                >
                    <ListItemAvatar>
                        <Avatar
                            alt={userFullName}
                            sx={{
                                width: drawerOpen ? 46 : 50,
                                height: drawerOpen ? 46 : 50,
                                bgcolor: 'primary.main',
                                color: 'primary.contrastText',
                                fontWeight: 600,
                            }}
                        >
                            {userFullName.charAt(0).toUpperCase()}
                        </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                        primary={userFullName}
                        secondary="Administrator"
                        primaryTypographyProps={{
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            sx: (theme) => ({
                                color: COLORS.textPrimary,
                                ...theme.applyStyles('dark', { color: 'rgba(255, 255, 255, 0.92)' }),
                            }),
                        }}
                        secondaryTypographyProps={{
                            fontSize: '0.75rem',
                            sx: (theme) => ({
                                color: COLORS.textMuted,
                                ...theme.applyStyles('dark', { color: 'rgba(255, 255, 255, 0.5)' }),
                            }),
                        }}
                    />
                </ListItem>
            </List>
            <Menu
                id="basic-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                MenuListProps={{
                    'aria-labelledby': 'basic-button',
                }}
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
            >
                <MenuItem onClick={handleLogout}>
                    <LogoutOutlined style={{ marginRight: 8 }} />
                    Logout
                </MenuItem>
            </Menu>
        </Box>
    );
}
