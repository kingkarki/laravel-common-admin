import { ReactNode, useEffect, useRef } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { Theme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

// project imports
import Breadcrumbs from 'components/@extended/Breadcrumbs';
import Loader from 'components/Loader';
import LoadingSpinner from 'components/LoadingSpinner';
import Drawer from './Drawer';
import HorizontalBar from './Drawer/HorizontalBar';
import Header from './Header';

import { getPersistedDrawerOpen, handlerDrawerOpen, useGetMenuMaster } from 'api/menu';
import { MenuOrientation } from 'config';
import useConfig from 'hooks/useConfig';

// ==============================|| MAIN LAYOUT ||============================== //

interface DashboardLayoutProps {
    children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const { menuMasterLoading } = useGetMenuMaster();
    const downLG = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));
    const downSM = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
    const { state } = useConfig();
    const isContainer = state.container;
    const isHorizontal = state.menuOrientation === MenuOrientation.HORIZONTAL && !downLG;

    // Tracks this mount's responsive initialization. Refs reset on every
    // DashboardLayout remount (Inertia renders a new layout per page), so a
    // remount with an unchanged breakpoint must NOT overwrite the saved state.
    const hasAppliedResponsiveDefault = useRef(false);
    const prevDownSM = useRef(downSM);

    useEffect(() => {
        if (state.menuOrientation === MenuOrientation.MINI_VERTICAL) {
            return;
        }

        // First run after (re)mount: respect the saved preference when present.
        // Only fall back to the existing responsive default (!downSM) when the
        // key is missing/invalid — handlerDrawerOpen persists that default.
        if (!hasAppliedResponsiveDefault.current) {
            hasAppliedResponsiveDefault.current = true;
            prevDownSM.current = downSM;
            if (getPersistedDrawerOpen() === null) {
                handlerDrawerOpen(!downSM);
            }
            return;
        }

        // Same mount, breakpoint actually changed (e.g. window resize):
        // keep the existing responsive behavior and persist the result.
        if (prevDownSM.current !== downSM) {
            prevDownSM.current = downSM;
            handlerDrawerOpen(!downSM);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [downSM]);

    if (menuMasterLoading) return <Loader />;

    return (
        <Box sx={{ display: 'flex', width: '100%' }}>
            {!isHorizontal ? <Drawer /> : null}

            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    minWidth: 0,
                }}
            >
                <LoadingSpinner />
                {isHorizontal ? <Header /> : null}
                {isHorizontal ? <HorizontalBar /> : null}

                <Box
                    component="main"
                    sx={(theme) => ({
                        flexGrow: 1,
                        minWidth: 0,
                        pt: { xs: 2, sm: 2 },
                        pb: { xs: 2, sm: 2 },
                        pr: { xs: 1.5, sm: 2 },
                        pl: { xs: 2.5, sm: 2 },
                        ...theme.applyStyles('light', { bgcolor: 'background.default' }),
                        ...theme.applyStyles('dark', { bgcolor: theme.vars.palette.background.workspace }),
                    })}
                >
                    <Container
                        maxWidth={isContainer ? 'xl' : false}
                        sx={{
                            ...(isContainer && { px: { xs: 0.5, sm: 2 } }),
                            position: 'relative',
                            minHeight: 'calc(100vh - 32px)',
                            display: 'flex',
                            flexDirection: 'column',
                        }}
                    >
                        <Breadcrumbs title={false} />
                        {children}
                    </Container>
                </Box>
            </Box>
        </Box>
    );
}
