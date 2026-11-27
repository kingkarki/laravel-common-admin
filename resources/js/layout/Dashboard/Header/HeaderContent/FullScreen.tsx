import { useCallback, useEffect, useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

// project imports
import IconButton from 'components/@extended/IconButton';

// assets
import FullscreenExitOutlined from '@ant-design/icons/FullscreenExitOutlined';
import FullscreenOutlined from '@ant-design/icons/FullscreenOutlined';

// ==============================|| HEADER CONTENT - FULLSCREEN ||============================== //

export default function FullScreen() {
    const [open, setOpen] = useState(false);
    const handleToggle = useCallback(() => {
        if (document && !document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }, []);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setOpen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []);

    return (
        <Box sx={{ flexShrink: 0 }}>
            <Tooltip title={open ? 'Exit Fullscreen' : 'Fullscreen'}>
                <IconButton
                    color="secondary"
                    variant="light"
                    sx={(theme) => ({
                        color: 'text.primary',
                        bgcolor: open ? 'grey.100' : 'transparent',
                        ...theme.applyStyles('dark', { bgcolor: open ? 'background.default' : 'transparent' }),
                    })}
                    aria-label="fullscreen toggler"
                    onClick={handleToggle}
                >
                    {open ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                </IconButton>
            </Tooltip>
        </Box>
    );
}
