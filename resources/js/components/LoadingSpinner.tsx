import { router } from '@inertiajs/react';
import { Box, CircularProgress } from '@mui/material';
import { useEffect, useState } from 'react';

export default function LoadingSpinner() {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const startHandler = () => setLoading(true);
        const finishHandler = () => setLoading(false);

        // Listen to Inertia navigation events
        const removeStart = router.on('start', startHandler);
        const removeFinish = router.on('finish', finishHandler);

        return () => {
            removeStart();
            removeFinish();
        };
    }, []);

    if (!loading) return null;

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 20,
                right: 24,
                zIndex: 1400,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 0.75,
                borderRadius: '50%',
                bgcolor: 'background.paper',
                boxShadow: 2,
            }}
        >
            <CircularProgress size={22} thickness={4} />
        </Box>
    );
}
