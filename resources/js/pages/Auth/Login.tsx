import { router, useForm } from '@inertiajs/react';
import { usePasskeyVerify } from '@laravel/passkeys/react';
import React, { FormEvent, useState } from 'react';

// Material-UI & Icons
import { PersonKeyIcon } from '@/components/icons';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

interface LoginData {
    email: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    passwordLoginEnabled?: boolean;
}

// Eye icons
const EyeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
        <circle cx="12" cy="12" r="3"></circle>
    </svg>
);

const EyeOffIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
        <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
);

/**
 * Email/password login form. Only mounted when email login is enabled, so the
 * form state and submit handler do not exist when it is disabled.
 */
const EmailLoginForm: React.FC = () => {
    const { data, setData, post, processing, errors } = useForm<LoginData>({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post('/login');
    };

    const handleClickShowPassword = () => {
        setShowPassword((prev) => !prev);
    };

    return (
        <form onSubmit={submit}>
            <Stack spacing={2.5}>
                {/* Email */}
                <Stack spacing={1}>
                    <InputLabel htmlFor="email" sx={{ fontSize: '0.875rem', fontWeight: 500, color: '#000000' }}>
                        Email Address
                    </InputLabel>

                    <TextField
                        id="email"
                        name="email"
                        type="text"
                        fullWidth
                        size="small"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="admin@example.com"
                        error={!!errors.email}
                        helperText={errors.email}
                        required
                        inputProps={{ autoComplete: 'username webauthn' }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 1,
                                bgcolor: '#fafafa',
                                color: '#000000',
                                '& fieldset': { borderColor: 'rgba(0, 0, 0, 0.23)' },
                                '&:hover fieldset': { borderColor: 'rgba(0, 0, 0, 0.4)' },
                                '& input': { color: '#000000' },
                            },
                            '& .MuiInputBase-input::placeholder': {
                                color: 'rgba(0, 0, 0, 0.45)',
                                opacity: 1,
                            },
                        }}
                    />
                </Stack>

                {/* Password */}
                <Stack spacing={1}>
                    <InputLabel htmlFor="password" sx={{ fontSize: '0.875rem', fontWeight: 500, color: '#000000' }}>
                        Password
                    </InputLabel>
                    <TextField
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        fullWidth
                        size="small"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="••••••"
                        error={!!errors.password}
                        helperText={errors.password}
                        required
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        aria-label="toggle password visibility"
                                        onClick={handleClickShowPassword}
                                        edge="end"
                                        size="small"
                                        sx={{ color: '#000000' }}
                                    >
                                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 1,
                                bgcolor: '#fafafa',
                                color: '#000000',
                                '& fieldset': { borderColor: 'rgba(0, 0, 0, 0.23)' },
                                '&:hover fieldset': { borderColor: 'rgba(0, 0, 0, 0.4)' },
                                '& input': { color: '#000000' },
                            },
                            '& .MuiInputBase-input::placeholder': {
                                color: 'rgba(0, 0, 0, 0.45)',
                                opacity: 1,
                            },
                        }}
                    />
                </Stack>

                <FormControlLabel
                    sx={{ alignSelf: 'flex-start', ml: 0, color: '#000000' }}
                    control={
                        <Checkbox
                            id="remember"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            size="small"
                            sx={{ color: 'rgba(0, 0, 0, 0.6)', '&.Mui-checked': { color: 'primary.main' } }}
                        />
                    }
                    label="Remember me"
                />

                {/* Submit */}
                <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    disabled={processing}
                    sx={{
                        py: 1.2,
                        textTransform: 'none',
                        fontSize: '1rem',
                        fontWeight: 500,
                        borderRadius: 1,
                        bgcolor: 'primary.main',
                        '&:hover': { bgcolor: 'primary.dark' },
                    }}
                >
                    {processing ? 'Logging in...' : 'Login'}
                </Button>
            </Stack>
        </form>
    );
};

const Login: React.FC<LoginProps> = ({ passwordLoginEnabled = false }) => {
    // Tracks only an explicit button tap. The hook's isLoading also covers
    // the background autofill ceremony, which waits indefinitely for the
    // user to pick a credential from the email field.
    const [passkeyTapped, setPasskeyTapped] = useState(false);

    const {
        verify,
        error: passkeyError,
        isSupported: passkeySupported,
    } = usePasskeyVerify({
        autofill: passwordLoginEnabled,
        remember: () => (document.querySelector('#remember') as HTMLInputElement | null)?.checked ?? false,
        onSuccess: (response) => {
            if (response.redirect) {
                router.visit(response.redirect);
            }
        },
    });

    const handlePasskeyClick = () => {
        setPasskeyTapped(true);
        void verify().finally(() => setPasskeyTapped(false));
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
                className="auth-login-card"
                sx={{
                    width: '100%',
                    maxWidth: 450,
                    p: 4,
                    colorScheme: 'light',
                }}
                style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 10,
                    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.12)',
                }}
            >
                <Stack spacing={3}>
                    {/* Header */}
                    {passwordLoginEnabled && (
                        <Typography variant="h5" fontWeight={600} sx={{ color: '#000000' }}>
                            Login
                        </Typography>
                    )}

                    <Stack spacing={2.5}>
                        {passwordLoginEnabled && (
                            <>
                                <EmailLoginForm />
                                <Divider sx={{ color: 'rgba(0, 0, 0, 0.5)', fontSize: '0.875rem' }}>OR</Divider>
                            </>
                        )}

                        <Button
                            type="button"
                            fullWidth
                            variant="contained"
                            onClick={handlePasskeyClick}
                            disabled={!passkeySupported || passkeyTapped}
                            startIcon={<PersonKeyIcon sx={{ color: '#ffffff' }} />}
                            sx={{
                                py: 1.2,
                                textTransform: 'none',
                                fontSize: '1rem',
                                fontWeight: 500,
                                borderRadius: 1,
                                background: '#000000 !important',
                                backgroundColor: '#000000 !important',
                                color: '#ffffff !important',
                                border: '1px solid #000000 !important',
                                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
                                transition: 'all 0.2s ease-in-out',
                                '&:hover': {
                                    background: '#1c1c1c !important',
                                    backgroundColor: '#1c1c1c !important',
                                    borderColor: '#1c1c1c !important',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
                                },
                                '&:disabled': {
                                    background: '#262626 !important',
                                    backgroundColor: '#262626 !important',
                                    color: '#737373 !important',
                                    borderColor: '#262626 !important',
                                    opacity: 0.6,
                                },
                            }}
                        >
                            {passkeyTapped ? 'Authenticating...' : 'Sign in with Passkey'}
                        </Button>
                        {passkeyError && (
                            <Typography variant="body2" color="error" sx={{ textAlign: 'center' }}>
                                {passkeyError}
                            </Typography>
                        )}
                        {!passkeySupported && (
                            <Typography variant="body2" sx={{ textAlign: 'center', color: 'rgba(0, 0, 0, 0.5)' }}>
                                Your browser does not support passkeys.
                            </Typography>
                        )}
                    </Stack>
                </Stack>
            </Box>
        </Box>
    );
};

export default Login;
