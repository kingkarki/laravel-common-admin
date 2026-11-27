// material-ui
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { Theme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

// project imports
import { MenuOrientation } from 'config';
import useConfig from 'hooks/useConfig';
import DrawerHeader from 'layout/Dashboard/Drawer/DrawerHeader';
import FullScreen from './FullScreen';

// ==============================|| HEADER - CONTENT ||============================== //

export default function HeaderContent() {
    const { state } = useConfig();

    const downLG = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));

    return (
        <>
            {state.menuOrientation === MenuOrientation.HORIZONTAL && !downLG && <DrawerHeader open={true} />}
            <Box sx={{ width: 1, ml: 1 }} />
            <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
                {!downLG && <FullScreen />}
            </Stack>
        </>
    );
}
