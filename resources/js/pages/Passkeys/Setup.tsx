import { useToast } from '@/contexts/ToastContext';
import { router } from '@inertiajs/react';
import type { PasskeyError } from '@laravel/passkeys';
import { InvalidDomainError, NotSupportedError, PasskeyExistsError, UserCancelledError } from '@laravel/passkeys';
import { usePasskeyRegister } from '@laravel/passkeys/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';

interface SetupProps {
    valid: boolean;
    reason: string | null;
    adminEmail: string | null;
    token: string | null;
}

function reasonMessage(reason: string | null): string {
    switch (reason) {
        case 'used':
            return 'This setup link has already been used.';
        case 'expired':
            return 'This setup link has expired. Please ask an administrator for a new one.';
        case 'inactive':
            return 'This administrator account is no longer active.';
        default:
            return 'This setup link is invalid.';
    }
}

function friendlyError(error: PasskeyError | null, fallback: string | null): string {
    if (error instanceof UserCancelledError) return 'The passkey prompt was dismissed. Try again when ready.';
    if (error instanceof PasskeyExistsError) return 'This device already has a passkey registered for this account.';
    if (error instanceof NotSupportedError) return 'This browser or device does not support passkeys.';
    if (error instanceof InvalidDomainError) return 'Passkeys cannot be used on this domain.';
    return fallback || 'Something went wrong. Please try again.';
}

const Setup: React.FC<SetupProps> = ({ valid, reason, adminEmail, token }) => {
    const { showSuccess, showError } = useToast();
    const [deviceName, setDeviceName] = useState('');
    const [completed, setCompleted] = useState(false);

    const { register, isLoading, error, errorInstance, isSupported } = usePasskeyRegister({
        ...(token
            ? {
                  routes: {
                      options: `/passkey/setup/${token}/options`,
                      submit: `/passkey/setup/${token}`,
                  },
              }
            : {}),
        onSuccess: () => {
            setCompleted(true);
            showSuccess('Passkey successfully added. You can now use your passkey to sign in.');
        },
        onError: (err) => {
            showError(friendlyError(err, error));
        },
    });

    const submit = () => {
        if (!deviceName.trim()) return;
        void register(deviceName.trim());
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
            }}
        >
            <Box
                sx={{
                    width: '100%',
                    maxWidth: 450,
                    p: 4,
                    backgroundColor: '#ffffff',
                    borderRadius: 2.5,
                    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.12)',
                }}
            >
                <Stack spacing={3}>
                    <Typography variant="h5" fontWeight={600} sx={{ color: '#000000' }}>
                        Set Up Your Passkey
                    </Typography>

                    {!valid || !token ? (
                        <Stack spacing={2.5}>
                            <Typography variant="body1" sx={{ color: '#000000' }}>
                                {reasonMessage(reason)}
                            </Typography>
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={() => router.visit('/login')}
                                sx={{ py: 1.2, textTransform: 'none', fontSize: '1rem', fontWeight: 500, borderRadius: 1 }}
                            >
                                Back to Login
                            </Button>
                        </Stack>
                    ) : completed ? (
                        <Stack spacing={2.5}>
                            <Typography variant="body1" sx={{ color: '#000000' }}>
                                Passkey successfully added.
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'rgba(0, 0, 0, 0.6)' }}>
                                You can now use your passkey to sign in.
                            </Typography>
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={() => router.visit('/login')}
                                sx={{ py: 1.2, textTransform: 'none', fontSize: '1rem', fontWeight: 500, borderRadius: 1 }}
                            >
                                Continue to Login
                            </Button>
                        </Stack>
                    ) : (
                        <Stack spacing={2.5}>
                            <Typography variant="body1" sx={{ color: '#000000' }}>
                                You&apos;re setting up a passkey for:
                            </Typography>
                            <Typography variant="body1" fontWeight={600} sx={{ color: '#000000' }}>
                                {adminEmail}
                            </Typography>
                            <TextField
                                fullWidth
                                size="small"
                                label="Device name"
                                placeholder="MacBook Pro"
                                value={deviceName}
                                onChange={(e) => setDeviceName(e.target.value)}
                                error={Boolean(error && errorInstance)}
                                helperText={error && errorInstance ? friendlyError(errorInstance, error) : 'e.g. MacBook Pro, iPhone, YubiKey'}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 1,
                                        bgcolor: '#fafafa',
                                        color: '#000000',
                                    },
                                }}
                            />
                            {!isSupported && (
                                <Typography variant="body2" sx={{ color: 'rgba(0, 0, 0, 0.6)' }}>
                                    This browser does not support passkeys.
                                </Typography>
                            )}
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={submit}
                                disabled={isLoading || !isSupported || !deviceName.trim()}
                                sx={{ py: 1.2, textTransform: 'none', fontSize: '1rem', fontWeight: 500, borderRadius: 1 }}
                            >
                                {isLoading ? 'Waiting for passkey…' : 'Create Passkey'}
                            </Button>
                        </Stack>
                    )}
                </Stack>
            </Box>
        </Box>
    );
};

export default Setup;
