import { ReactNode } from 'react';

// material-ui
import Box from '@mui/material/Box';
import { styled, Theme, useTheme } from '@mui/material/styles';
import { MUIStyledCommonProps } from '@mui/system';

// project imports
import { ThemeDirection } from 'config';
import { withAlpha } from 'utils/colorUtils';

// third-party
import { BrowserView, MobileView } from 'react-device-detect';
import SimpleBar, { Props } from 'simplebar-react';

// root style
const RootStyle = styled(BrowserView)({
    flex: 1,
    flexGrow: 1,
    minHeight: 0,
    height: '100%',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
});

// scroll bar wrapper
const SimpleBarStyle = styled(SimpleBar)(({ theme }) => ({
    flex: 1,
    minHeight: 0,
    maxHeight: '100%',
    '& .simplebar-scrollbar': {
        '&:before': {
            background: withAlpha(theme.vars.palette.grey[500], 0.48),
            ...theme.applyStyles('dark', { background: withAlpha(theme.vars.palette.grey[200], 0.48) }),
        },
        '&.simplebar-visible:before': {
            opacity: 1,
        },
    },
    '& .simplebar-track': {
        '&.simplebar-vertical': {
            width: 10,
        },
    },
    '& .simplebar-track.simplebar-horizontal .simplebar-scrollbar': {
        height: 6,
    },
    '& .simplebar-mask': {
        zIndex: 'inherit',
    },
}));

// ==============================|| SIMPLE SCROLL BAR ||============================== //

export default function SimpleBarScroll({ children, sx, ...other }: MUIStyledCommonProps<Theme> & Props) {
    const theme = useTheme();

    return (
        <>
            <RootStyle>
                <SimpleBarStyle
                    clickOnTrack={false}
                    sx={sx}
                    data-simplebar-direction={theme.direction === ThemeDirection.RTL ? 'rtl' : 'ltr'}
                    {...other}
                >
                    {children as ReactNode}
                </SimpleBarStyle>
            </RootStyle>
            <MobileView style={{ display: 'flex', flex: 1, minHeight: 0, flexDirection: 'column', overflow: 'hidden' }}>
                <Box
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        WebkitOverflowScrolling: 'touch',
                        ...sx,
                    }}
                    {...other}
                >
                    {children as ReactNode}
                </Box>
            </MobileView>
        </>
    );
}
