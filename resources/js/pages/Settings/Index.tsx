import { useToast } from '@/contexts/ToastContext';
import { Head, router } from '@inertiajs/react';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Box, Divider, IconButton, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import MainCard from 'components/MainCard';
import { DEFAULT_THEME_MODE, ThemeMode } from 'config';
import DashboardLayout from 'layout/Dashboard';
import { ReactNode, useState } from 'react';
import { COLORS } from 'themes/tokens';

// Must list the same keys as Setting::DEFINITIONS in app/Models/Setting.php.
const FIELDS: { key: string; label: string; type: 'toggle' | 'email' }[] = [
    { key: 'password_login_enabled', label: 'Enable Admin Login With Password', type: 'toggle' },
    { key: 'admin_email', label: 'Admin Email', type: 'email' },
    { key: 'bcc_email', label: 'Email Bcc', type: 'email' },
];

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} alignItems={{ sm: 'center' }} sx={{ py: 1.75 }}>
            <Typography variant="body2" sx={{ width: { sm: 260 }, flexShrink: 0, fontWeight: 600, color: COLORS.textPrimary }}>
                {label}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                {children}
            </Stack>
        </Stack>
    );
}

export default function Index({ settings }: { settings: Record<string, string> }) {
    const { showSuccess, showError } = useToast();
    const { mode, setMode } = useColorScheme();

    const [editing, setEditing] = useState<string | null>(null);
    const [draft, setDraft] = useState('');
    const [saving, setSaving] = useState(false);

    const save = (key: string, value: string) => {
        setSaving(true);
        router.patch(
            `/settings/${key}`,
            { value },
            {
                preserveScroll: true,
                onSuccess: () => {
                    showSuccess('Setting updated successfully.');
                    setEditing(null);
                },
                onError: (errors) => showError(errors.value ?? 'Failed to update setting.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <DashboardLayout>
            <Head title="General Settings" />
            <MainCard>
                <Typography variant="h5" sx={{ color: COLORS.textPrimary }}>
                    General Settings
                </Typography>
                <Typography variant="body2" sx={{ color: COLORS.textSecondary, mb: 1 }}>
                    Configure application settings
                </Typography>

                <Stack divider={<Divider />}>
                    {FIELDS.map(({ key, label, type }) => (
                        <Row key={key} label={label}>
                            {type === 'toggle' ? (
                                <Switch
                                    checked={settings[key] === '1'}
                                    onChange={(_, checked) => save(key, checked ? '1' : '0')}
                                    disabled={saving}
                                    slotProps={{ input: { 'aria-label': label } }}
                                />
                            ) : editing === key ? (
                                <Box
                                    component="form"
                                    noValidate
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        save(key, draft);
                                    }}
                                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1 }}
                                >
                                    <TextField
                                        type="email"
                                        value={draft}
                                        onChange={(event) => setDraft(event.target.value)}
                                        onKeyDown={(event) => event.key === 'Escape' && setEditing(null)}
                                        size="small"
                                        fullWidth
                                        autoFocus
                                        disabled={saving}
                                        slotProps={{ htmlInput: { 'aria-label': label } }}
                                    />
                                    <IconButton type="submit" size="small" color="primary" aria-label="Save" disabled={saving}>
                                        <CheckOutlinedIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton size="small" aria-label="Cancel" onClick={() => setEditing(null)} disabled={saving}>
                                        <CloseOutlinedIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            ) : (
                                <>
                                    <Typography variant="body2" noWrap sx={{ flex: 1, color: settings[key] ? COLORS.textPrimary : COLORS.textMuted }}>
                                        {settings[key] || 'Not set'}
                                    </Typography>
                                    <IconButton
                                        size="small"
                                        color="primary"
                                        aria-label={`Edit ${label}`}
                                        disabled={editing !== null}
                                        onClick={() => {
                                            setEditing(key);
                                            setDraft(settings[key]);
                                        }}
                                    >
                                        <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                </>
                            )}
                        </Row>
                    ))}

                    {/* Theme mode is a per-browser preference, so it is not stored on the server. */}
                    <Row label="Theme Mode">
                        <ToggleButtonGroup
                            value={mode ?? DEFAULT_THEME_MODE}
                            exclusive
                            onChange={(_, value) => value && setMode(value)}
                            size="small"
                            color="primary"
                            aria-label="Theme Mode"
                            // The card stays white in dark mode, so unselected buttons need dark text.
                            sx={{ '& .MuiToggleButton-root:not(.Mui-selected)': { color: COLORS.textPrimary, borderColor: COLORS.border } }}
                        >
                            <ToggleButton value={ThemeMode.LIGHT}>Light</ToggleButton>
                            <ToggleButton value={ThemeMode.DARK}>Dark</ToggleButton>
                            <ToggleButton value={ThemeMode.SYSTEM}>System</ToggleButton>
                        </ToggleButtonGroup>
                    </Row>
                </Stack>
            </MainCard>
        </DashboardLayout>
    );
}
