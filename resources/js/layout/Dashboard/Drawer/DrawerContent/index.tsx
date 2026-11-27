// material-ui
import Box from '@mui/material/Box';

// project imports
import Navigation from './Navigation';
import NavUser from './NavUser';

// ==============================|| DRAWER CONTENT ||============================== //

export default function DrawerContent() {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowX: 'hidden',
                    overflowY: 'auto',
                    scrollbarWidth: 'thin',
                    '&::-webkit-scrollbar': {
                        WebkitAppearance: 'none',
                        width: 8,
                    },
                    '&::-webkit-scrollbar-thumb': {
                        borderRadius: 8,
                        backgroundColor: 'rgba(0, 0, 0, 0.28)',
                    },
                }}
            >
                <Navigation />
            </Box>
            <NavUser />
        </Box>
    );
}
