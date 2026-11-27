import PasskeySection, { AdminPasskey } from '@/components/AdminUsers/PasskeySection';
import { cancelButtonSx } from '@/constants/buttonStyles';
import { useToast } from '@/contexts/ToastContext';
import DashboardLayout from '@/layout/Dashboard';
import { formatDisplayDateTime } from '@/utils/DateFormat';
import { router, usePage } from '@inertiajs/react';
import { ArrowBack, Email, InfoOutlined, Lock, Visibility, VisibilityOff } from '@mui/icons-material';
import {
    Box,
    Button,
    Card,
    CardContent,
    FormControlLabel,
    Grid,
    IconButton,
    InputAdornment,
    Stack,
    Switch,
    TextField,
    Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { COLORS, GRADIENT, PRIMARY_RGB } from 'themes/tokens';

interface AdminUser {
    id: number;
    email: string;
    admin_type: string;
    is_inactive: boolean;
    created_at: string;
}

interface EditProps {
    adminUser: AdminUser;
    passwordLoginEnabled?: boolean;
    passkeys?: AdminPasskey[];
}

export default function Edit({ adminUser, passwordLoginEnabled = false, passkeys = [] }: EditProps) {
    const { showSuccess, showError } = useToast();
    const { auth } = usePage<{ auth: { user: { id: number } | null } }>().props;

    const inputSx = {
        '& .MuiOutlinedInput-root': {
            backgroundColor: '#fff',
            color: '#1a1a1a',
            '& fieldset': { borderColor: '#e0e0e0' },
            '&:hover fieldset': { borderColor: '#c4c4c4' },
            '&.Mui-focused fieldset': { borderColor: COLORS.primary },
            '& input': {
                color: '#1a1a1a',
                WebkitTextFillColor: '#1a1a1a',
                '&::placeholder': { color: '#9e9e9e', opacity: 1 },
            },
        },
        '& .MuiInputLabel-root': {
            color: '#757575',
            '&.Mui-focused': { color: COLORS.primary },
        },
    };
    const [form, setForm] = useState({
        email: adminUser.email || '',
        password: '',
        password_confirmation: '',
        admin_type: 'super_admin',
        is_inactive: adminUser.is_inactive || false,
    });

    const [errors, setErrors] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;

        if (type === 'checkbox') {
            setForm((prev) => ({ ...prev, [name]: checked }));
        } else {
            setForm((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        // Client-side validation
        const newErrors: Record<string, string> = {};
        if (!form.email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email is invalid';

        // Password is optional for editing
        if (passwordLoginEnabled && form.password) {
            if (form.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
            if (form.password !== form.password_confirmation) newErrors.password_confirmation = 'Passwords do not match';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setLoading(false);
            return;
        }

        router.put(`/admin-users/${adminUser.id}`, form, {
            onSuccess: () => {
                showSuccess('Admin user updated successfully!');
                router.visit('/admin-users');
            },
            onError: (errors) => {
                setErrors(errors);
                showError(errors.is_inactive ?? 'Failed to update admin user. Please check the form.');
            },
            onFinish: () => setLoading(false),
        });
    };

    const handleCancel = () => {
        router.visit('/admin-users');
    };

    return (
        <DashboardLayout>
            <Box
                sx={{
                    width: { xs: '100%', md: '70%' },
                    mx: { xs: 0, md: 'auto' },
                    bgcolor: '#ffffff',
                    borderRadius: 3,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                    p: 4,
                    my: 4,
                }}
            >
                {/* Back Button */}
                <Box sx={{ mb: 3 }}>
                    <Button
                        startIcon={<ArrowBack />}
                        onClick={handleCancel}
                        variant="contained"
                        size="medium"
                        sx={{
                            background: GRADIENT.primary,
                            color: '#FFFFFF',
                            '&:hover': {
                                background: GRADIENT.primaryHover,
                                boxShadow: `0 4px 12px rgba(${PRIMARY_RGB}, 0.4)`,
                            },
                        }}
                    >
                        Back
                    </Button>
                </Box>

                {/* Header */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" fontWeight={700} gutterBottom sx={{ color: '#000' }}>
                        Edit Admin User
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#666' }}>
                        Update administrator account details and permissions
                    </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                    <Stack spacing={3}>
                        {/* Email Section */}
                        <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 2 }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ color: '#000', mb: 2 }}>
                                    Email Address
                                </Typography>
                                <TextField
                                    fullWidth
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="admin@example.com"
                                    error={!!errors.email}
                                    helperText={errors.email}
                                    sx={inputSx}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Email sx={{ color: '#666' }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </CardContent>
                        </Card>

                        {/* Password Section */}
                        {passwordLoginEnabled && (
                            <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 2 }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box sx={{ mb: 3 }}>
                                        <Typography variant="h6" fontWeight={600} gutterBottom sx={{ color: '#000' }}>
                                            Change Password
                                        </Typography>
                                        <Box
                                            sx={{
                                                mt: 2,
                                                p: 2,
                                                bgcolor: '#fff8e1',
                                                borderRadius: 1,
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                gap: 1.5,
                                            }}
                                        >
                                            <InfoOutlined sx={{ color: '#f57c00', fontSize: 20, mt: 0.2 }} />
                                            <Typography variant="body2" sx={{ color: '#000' }}>
                                                Leave password fields empty to keep the current password
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Grid container spacing={2}>
                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <TextField
                                                fullWidth
                                                label="New Password"
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                value={form.password}
                                                onChange={handleChange}
                                                error={!!errors.password}
                                                helperText={errors.password || 'Minimum 8 characters'}
                                                sx={inputSx}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <Lock sx={{ color: '#666' }} />
                                                        </InputAdornment>
                                                    ),
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </Grid>

                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <TextField
                                                fullWidth
                                                label="Confirm New Password"
                                                name="password_confirmation"
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={form.password_confirmation}
                                                onChange={handleChange}
                                                error={!!errors.password_confirmation}
                                                helperText={errors.password_confirmation || 'Re-enter password'}
                                                sx={inputSx}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <Lock sx={{ color: '#666' }} />
                                                        </InputAdornment>
                                                    ),
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton
                                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                                edge="end"
                                                                size="small"
                                                            >
                                                                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        )}

                        {/* Account Status Section */}
                        <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 2 }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ color: '#000', mb: 2 }}>
                                    Account Status
                                </Typography>

                                <Box
                                    sx={{
                                        p: 2.5,
                                        bgcolor: form.is_inactive ? '#ffebee' : '#e8f5e9',
                                        borderRadius: 2,
                                        border: '1px solid',
                                        borderColor: form.is_inactive ? '#ffcdd2' : '#c8e6c9',
                                    }}
                                >
                                    <FormControlLabel
                                        control={<Switch name="is_inactive" checked={form.is_inactive} onChange={handleChange} color="error" />}
                                        label={
                                            <Box>
                                                <Typography variant="body1" fontWeight={600} sx={{ color: '#000' }}>
                                                    Set as Inactive
                                                </Typography>
                                                <Typography variant="body2" sx={{ color: '#666', mt: 0.5 }}>
                                                    Inactive users cannot log in to the system
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                </Box>

                                <Box
                                    sx={{
                                        mt: 2,
                                        p: 2,
                                        bgcolor: '#f5f5f5',
                                        borderRadius: 1,
                                        border: '1px solid #e0e0e0',
                                    }}
                                >
                                    <Typography variant="caption" sx={{ color: '#666', fontWeight: 500 }}>
                                        Account Created: {formatDisplayDateTime(adminUser.created_at)}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>

                        {/* Passkey Section */}
                        <PasskeySection
                            adminId={adminUser.id}
                            adminEmail={adminUser.email}
                            passkeys={passkeys}
                            isOwnAccount={auth.user?.id === adminUser.id}
                        />

                        {/* Action Buttons */}
                        <Card sx={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)', borderRadius: 2 }}>
                            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                                <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={{ xs: 1.5, sm: 2 }} justifyContent="flex-end">
                                    <Button
                                        variant="text"
                                        onClick={handleCancel}
                                        disabled={loading}
                                        size="medium"
                                        sx={{
                                            width: { xs: '100%', sm: 'auto' },
                                            minWidth: { xs: 'auto', sm: 120 },
                                            py: { xs: 1, sm: 1.2 },
                                            fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                                            ...cancelButtonSx,
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        disabled={loading}
                                        size="medium"
                                        sx={{
                                            width: { xs: '100%', sm: 'auto' },
                                            minWidth: { xs: 'auto', sm: 180 },
                                            py: { xs: 1, sm: 1.2 },
                                            fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                                            background: GRADIENT.primary,
                                            color: '#FFFFFF',
                                            '&:hover': {
                                                background: GRADIENT.primaryHover,
                                                boxShadow: `0 4px 12px rgba(${PRIMARY_RGB}, 0.4)`,
                                            },
                                            '&:disabled': {
                                                background: GRADIENT.primary,
                                                opacity: 0.6,
                                            },
                                        }}
                                    >
                                        {loading ? 'Updating...' : 'Update Admin User'}
                                    </Button>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Stack>
                </form>
            </Box>
        </DashboardLayout>
    );
}
