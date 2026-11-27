import { useToast } from '@/contexts/ToastContext';
import { formatDisplayDateTime } from '@/utils/DateFormat';
import { router } from '@inertiajs/react';
import type { PasskeyError } from '@laravel/passkeys';
import { InvalidDomainError, NotSupportedError, PasskeyExistsError, UserCancelledError } from '@laravel/passkeys';
import { usePasskeyRegister } from '@laravel/passkeys/react';
import { DeleteOutline, KeyOutlined, LinkOutlined } from '@mui/icons-material';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { useState } from 'react';
import { COLORS, GRADIENT, PRIMARY_RGB } from 'themes/tokens';

export interface AdminPasskey {
    id: number;
    name: string;
    created_at: string;
    last_used_at: string | null;
}

interface PasskeySectionProps {
    adminId: number;
    adminEmail: string;
    passkeys: AdminPasskey[];
    isOwnAccount: boolean;
}

function friendlyPasskeyError(error: PasskeyError | null, fallback: string | null): string {
    if (error instanceof UserCancelledError) return 'The passkey prompt was dismissed. Try again when ready.';
    if (error instanceof PasskeyExistsError) return 'This device already has a passkey registered for this account.';
    if (error instanceof NotSupportedError) return 'This browser or device does not support passkeys.';
    if (error instanceof InvalidDomainError) return 'Passkeys cannot be used on this domain.';
    return fallback || 'Something went wrong. Please try again.';
}

function xsrfHeaders(): Record<string, string> {
    const match = document.cookie.split('; ').find((row) => row.startsWith('XSRF-TOKEN='));
    const token = match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
    return {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(token ? { 'X-XSRF-TOKEN': token } : {}),
    };
}

export default function PasskeySection({ adminId, adminEmail, passkeys, isOwnAccount }: PasskeySectionProps) {
    const { showSuccess, showError } = useToast();
    const [nameDialogOpen, setNameDialogOpen] = useState(false);
    const [deviceName, setDeviceName] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<AdminPasskey | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [linkLoading, setLinkLoading] = useState(false);

    const { register, isLoading, error, errorInstance, isSupported } = usePasskeyRegister({
        onSuccess: () => {
            setNameDialogOpen(false);
            setDeviceName('');
            showSuccess('Passkey created successfully.');
            router.reload({ only: ['passkeys'] });
        },
        onError: (err) => {
            showError(friendlyPasskeyError(err, error));
        },
    });

    const handleAddPasskey = () => {
        const name = deviceName.trim();
        if (!name) return;
        void register(name);
    };

    const handleCopySetupLink = async () => {
        setLinkLoading(true);
        try {
            const response = await fetch(`/admin-users/${adminId}/passkey-setup-link`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: xsrfHeaders(),
                body: JSON.stringify({}),
            });
            if (!response.ok) {
                const data = (await response.json().catch(() => null)) as { message?: string } | null;
                throw new Error(data?.message || 'Could not generate a setup link.');
            }
            const data = (await response.json()) as { url: string };
            await navigator.clipboard.writeText(data.url);
            showSuccess('Passkey setup link copied. This link expires in 30 minutes and can only be used once.');
        } catch (e) {
            showError(e instanceof Error ? e.message : 'Could not generate a setup link.');
        } finally {
            setLinkLoading(false);
        }
    };

    const handleDelete = (passkey: AdminPasskey) => {
        setDeleteTarget(passkey);
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin-users/${adminId}/passkeys/${deleteTarget.id}`, {
            preserveState: true,
            onSuccess: () => {
                showSuccess('Passkey revoked successfully.');
                setDeleteTarget(null);
                router.reload({ only: ['passkeys'] });
            },
            onError: () => {
                showError('Failed to revoke passkey.');
            },
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 2 }}>
            <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ color: '#000', mb: 0.5 }}>
                    Security
                </Typography>
                <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>
                    Passkeys{isOwnAccount ? '' : ` for ${adminEmail}`}
                </Typography>

                {passkeys.length === 0 ? (
                    <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>
                        No passkeys registered.
                    </Typography>
                ) : (
                    <Stack spacing={1.5} sx={{ mb: 2 }}>
                        {passkeys.map((passkey) => (
                            <Box
                                key={passkey.id}
                                sx={{
                                    p: 2,
                                    bgcolor: '#f9f9f9',
                                    borderRadius: 1.5,
                                    border: '1px solid #e8e8e8',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 2,
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                                    <KeyOutlined sx={{ color: '#666' }} />
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography variant="body1" fontWeight={600} sx={{ color: '#000' }} noWrap>
                                            {passkey.name}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: '#666' }}>
                                            Added: {formatDisplayDateTime(passkey.created_at)}
                                            {'  ·  '}
                                            Last used: {passkey.last_used_at ? formatDisplayDateTime(passkey.last_used_at) : 'Never'}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Tooltip title="Revoke passkey">
                                    <IconButton
                                        color="error"
                                        size="small"
                                        onClick={() => handleDelete(passkey)}
                                        aria-label={`Revoke passkey ${passkey.name}`}
                                    >
                                        <DeleteOutline />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        ))}
                    </Stack>
                )}

                <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                    {isOwnAccount && (
                        <Button
                            variant="contained"
                            startIcon={<KeyOutlined />}
                            onClick={() => setNameDialogOpen(true)}
                            disabled={!isSupported || isLoading}
                            title={isSupported ? 'Register a passkey on this device' : 'This browser does not support passkeys'}
                            sx={{
                                minWidth: 180,
                                background: COLORS.textPrimary,
                                color: '#FFFFFF',
                                '& .MuiButton-startIcon': { color: '#FFFFFF' },
                                '&:hover': {
                                    background: '#2c2c2c',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                                },
                                '&:disabled': {
                                    background: COLORS.textPrimary,
                                    color: '#FFFFFF',
                                    opacity: 0.6,
                                },
                            }}
                        >
                            {isLoading ? 'Waiting for passkey…' : 'Add Passkey'}
                        </Button>
                    )}
                    <Button
                        variant="contained"
                        startIcon={<LinkOutlined />}
                        onClick={() => void handleCopySetupLink()}
                        disabled={linkLoading}
                        sx={{
                            minWidth: 220,
                            background: GRADIENT.primary,
                            color: '#FFFFFF',
                            '& .MuiButton-startIcon': { color: '#FFFFFF' },
                            '&:hover': {
                                background: GRADIENT.primaryHover,
                                boxShadow: `0 4px 12px rgba(${PRIMARY_RGB}, 0.4)`,
                            },
                            '&:disabled': {
                                background: GRADIENT.primary,
                                color: '#FFFFFF',
                                opacity: 0.6,
                            },
                        }}
                    >
                        {linkLoading ? 'Generating…' : 'Copy Passkey Setup Link'}
                    </Button>
                </Stack>
                {!isSupported && isOwnAccount && (
                    <Typography variant="caption" sx={{ color: '#666', mt: 1, display: 'block' }}>
                        This browser does not support passkeys. Use password login instead.
                    </Typography>
                )}

                {/* Device name dialog */}
                <Dialog open={nameDialogOpen} onClose={() => setNameDialogOpen(false)} maxWidth="xs" fullWidth>
                    <DialogTitle>Add Passkey</DialogTitle>
                    <DialogContent>
                        <DialogContentText sx={{ mb: 2 }}>
                            Give this passkey a friendly name, then complete the browser prompt using Touch ID, Face ID, Windows Hello, or a security
                            key.
                        </DialogContentText>
                        <TextField
                            autoFocus
                            fullWidth
                            label="Device name"
                            placeholder="MacBook Pro"
                            value={deviceName}
                            onChange={(e) => setDeviceName(e.target.value)}
                            helperText={error && errorInstance ? friendlyPasskeyError(errorInstance, error) : 'e.g. MacBook Pro, iPhone, YubiKey'}
                            error={Boolean(error && errorInstance)}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setNameDialogOpen(false)} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddPasskey} variant="contained" disabled={isLoading || !deviceName.trim()}>
                            {isLoading ? 'Waiting for passkey…' : 'Continue'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Revoke confirmation dialog */}
                <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
                    <DialogTitle>Revoke passkey?</DialogTitle>
                    <DialogContent>
                        <DialogContentText>
                            This will remove the passkey <strong>{deleteTarget?.name}</strong>
                            {deleteTarget ? ` for ${adminEmail}` : ''}. The administrator can still sign in with their password.
                        </DialogContentText>
                        {passkeys.length === 1 && (
                            <Box sx={{ mt: 2 }}>
                                <Chip label="This is the last passkey on this account" color="warning" size="small" />
                            </Box>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
                            Cancel
                        </Button>
                        <Button onClick={confirmDelete} variant="contained" color="error" disabled={deleting}>
                            {deleting ? 'Revoking…' : 'Revoke'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </CardContent>
        </Card>
    );
}
