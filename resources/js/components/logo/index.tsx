import { router, usePage } from '@inertiajs/react';

// material-ui
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { SxProps } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { GRADIENT } from 'themes/tokens';

// ==============================|| MAIN LOGO ||============================== //

interface Props {
    /** Mini drawer: show only the initial so it fits the narrow rail */
    isIcon?: boolean;
    sx?: SxProps;
}

/** Text logo built from APP_NAME. Swap the markup here for an image if a project has one. */
export default function LogoSection({ isIcon, sx }: Props) {
    const { name } = usePage<{ name: string }>().props;

    return (
        <ButtonBase
            disableRipple
            aria-label={`${name} home`}
            onClick={() => router.visit('/')}
            sx={{ display: 'flex', alignItems: 'center', justifyContent: isIcon ? 'center' : 'flex-start', gap: 1.25, p: 0, borderRadius: 1, ...sx }}
        >
            <Box
                aria-hidden
                sx={{
                    width: 40,
                    height: 40,
                    flexShrink: 0,
                    borderRadius: 1.5,
                    display: 'grid',
                    placeItems: 'center',
                    background: GRADIENT.primary,
                    color: '#fff',
                    fontSize: '1.125rem',
                    fontWeight: 700,
                }}
            >
                {name.charAt(0).toUpperCase()}
            </Box>
            {!isIcon && (
                <Typography variant="h5" component="span" noWrap sx={{ color: 'text.primary' }}>
                    {name}
                </Typography>
            )}
        </ButtonBase>
    );
}
