import { CheckCircle, Error as ErrorIcon, Info, Warning } from '@mui/icons-material';
import { Alert, AlertColor, Slide, SlideProps, Snackbar } from '@mui/material';
import React, { createContext, ReactNode, useContext, useState } from 'react';

interface ToastContextType {
    showToast: (message: string, severity?: AlertColor) => void;
    showSuccess: (message: string) => void;
    showError: (message: string) => void;
    showWarning: (message: string) => void;
    showInfo: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

function SlideTransition(props: SlideProps) {
    return <Slide {...props} direction="down" />;
}

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [severity, setSeverity] = useState<AlertColor>('success');

    const showToast = (msg: string, sev: AlertColor = 'success') => {
        setMessage(msg);
        setSeverity(sev);
        setOpen(true);
    };

    const showSuccess = (msg: string) => showToast(msg, 'success');
    const showError = (msg: string) => showToast(msg, 'error');
    const showWarning = (msg: string) => showToast(msg, 'warning');
    const showInfo = (msg: string) => showToast(msg, 'info');

    const handleClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') {
            return;
        }
        setOpen(false);
    };

    const getIcon = () => {
        switch (severity) {
            case 'success':
                return <CheckCircle fontSize="inherit" />;
            case 'error':
                return <ErrorIcon fontSize="inherit" />;
            case 'warning':
                return <Warning fontSize="inherit" />;
            case 'info':
                return <Info fontSize="inherit" />;
            default:
                return undefined;
        }
    };

    return (
        <ToastContext.Provider value={{ showToast, showSuccess, showError, showWarning, showInfo }}>
            {children}
            <Snackbar
                open={open}
                autoHideDuration={4000}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                TransitionComponent={SlideTransition}
            >
                <Alert
                    onClose={handleClose}
                    severity={severity}
                    variant="filled"
                    icon={getIcon()}
                    sx={{
                        width: '100%',
                        minWidth: '300px',
                        fontSize: '0.95rem',
                        fontWeight: 500,
                        boxShadow: 3,
                    }}
                >
                    {message}
                </Alert>
            </Snackbar>
        </ToastContext.Provider>
    );
};

export const useToast = (): ToastContextType => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
