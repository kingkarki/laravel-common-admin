import { COLORS, DARK_DRAWER_NAV, LIGHT_DRAWER_NAV } from 'themes/tokens';
// material-ui
import useMediaQuery from '@mui/material/useMediaQuery';

// project imports
import IconButton from 'components/@extended/IconButton';
import Logo from 'components/logo';
import DrawerHeaderStyled from './DrawerHeaderStyled';

import { handlerDrawerOpen } from 'api/menu';
import { MenuOrientation } from 'config';
import useConfig from 'hooks/useConfig';

// assets
import MenuFoldOutlined from '@ant-design/icons/MenuFoldOutlined';
import MenuUnfoldOutlined from '@ant-design/icons/MenuUnfoldOutlined';

interface Props {
    open: boolean;
}

// ==============================|| DRAWER HEADER ||============================== //

export default function DrawerHeader({ open }: Props) {
    const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));

    const { state } = useConfig();
    const isHorizontal = state.menuOrientation === MenuOrientation.HORIZONTAL && !downLG;

    return (
        <DrawerHeaderStyled
            open={open}
            sx={{
                minHeight: isHorizontal ? 'unset' : open ? 64 : 56,
                width: isHorizontal ? { xs: '100%', lg: '424px' } : '100%',
                flexDirection: !isHorizontal && !open ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: !isHorizontal && open ? 'space-between' : 'center',
                gap: !isHorizontal ? 1 : 0,
                paddingTop: isHorizontal ? { xs: '10px', lg: '0' } : 1.5,
                paddingBottom: isHorizontal ? { xs: '18px', lg: '0' } : open ? 1.5 : 1,
                paddingLeft: isHorizontal ? { xs: '24px', lg: '0' } : open ? 2 : 0.75,
                paddingRight: open ? 1.5 : 0.75,
            }}
        >
            <Logo isIcon={!open} sx={!isHorizontal && open ? { flex: 1, minWidth: 0 } : undefined} />
            {!isHorizontal && (
                <IconButton
                    aria-label={open ? 'close drawer' : 'open drawer'}
                    onClick={() => handlerDrawerOpen(!open)}
                    color="inherit"
                    variant="text"
                    size="small"
                    sx={(theme) => ({
                        width: 36,
                        height: 36,
                        borderRadius: '10px',
                        flexShrink: 0,
                        color: COLORS.textPrimary,
                        bgcolor: 'rgba(24, 24, 24, 0.04)',
                        border: `1px solid ${COLORS.border}`,
                        '& .anticon': { color: 'inherit', fontSize: '1rem' },
                        '&:hover': {
                            bgcolor: LIGHT_DRAWER_NAV.hoverBg,
                            color: COLORS.textPrimary,
                        },
                        ...theme.applyStyles('dark', {
                            color: DARK_DRAWER_NAV.color,
                            bgcolor: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            '& .anticon': { color: DARK_DRAWER_NAV.color },
                            '&:hover': {
                                bgcolor: DARK_DRAWER_NAV.hoverBg,
                                color: '#fff',
                                '& .anticon': { color: '#fff' },
                            },
                        }),
                    })}
                >
                    {!open ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                </IconButton>
            )}
        </DrawerHeaderStyled>
    );
}
